"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getShop } from "@/lib/auth";
import {
  isValidDateStr,
  isValidPhone,
  normalizePhone,
  todayStr,
} from "@/lib/format";
import { formatQty, parseQty } from "@/lib/stock";
import { billNoText, isPaymentMode, lineTotalFor } from "@/lib/sales";

export type SaleActionState = {
  error?: string;
  saleId?: string;
  savedAt?: number;
  done?: boolean;
};

class SaleError extends Error {}

function revalidateSales(customerId?: string | null) {
  revalidatePath("/sales");
  revalidatePath("/sales/new");
  revalidatePath("/products");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  revalidatePath("/customers");
  if (customerId) revalidatePath(`/customers/${customerId}`);
}

export async function createSaleAction(
  _prev: SaleActionState,
  formData: FormData,
): Promise<SaleActionState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  // ---- Items ----
  let rawItems: unknown;
  try {
    rawItems = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    rawItems = null;
  }
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { error: "Add at least one product to the sale." };
  }
  if (rawItems.length > 100) return { error: "A bill can have at most 100 items." };

  const wanted: { productId: string; qty: string }[] = [];
  const seenIds = new Set<string>();
  for (const raw of rawItems) {
    const productId = String((raw as { productId?: unknown })?.productId ?? "");
    const qty = String((raw as { qty?: unknown })?.qty ?? "");
    if (!productId) return { error: "Add at least one product to the sale." };
    if (seenIds.has(productId)) return { error: "A product is added twice in this sale." };
    seenIds.add(productId);
    wanted.push({ productId, qty });
  }

  // ---- Payment, customer, money, date ----
  const paymentMode = String(formData.get("paymentMode") ?? "");
  if (!isPaymentMode(paymentMode)) return { error: "Choose Cash, UPI or Udhaar." };

  const customerIdRaw = String(formData.get("customerId") ?? "").trim();
  const newCustomerName = String(formData.get("newCustomerName") ?? "").trim();
  const newCustomerPhoneRaw = String(formData.get("newCustomerPhone") ?? "").trim();

  const date = String(formData.get("date") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const discountRaw = String(formData.get("discount") ?? "").trim();

  if (!isValidDateStr(date)) return { error: "Enter a valid date." };
  if (date > todayStr()) return { error: "Date cannot be in the future." };
  if (note.length > 200) return { error: "Note is too long." };

  // ---- Customer validation (some checks need the DB, inside the transaction) ----
  const isNewCustomer = customerIdRaw === "__new__";
  if (isNewCustomer) {
    if (!newCustomerName) return { error: "Enter the customer name." };
    if (newCustomerName.length > 80) return { error: "Customer name is too long." };
    if (!isValidPhone(newCustomerPhoneRaw)) {
      return { error: "Enter a valid 10-digit mobile number." };
    }
  }
  if (paymentMode === "UDHAAR" && !customerIdRaw) {
    return { error: "Choose a customer for a udhaar sale." };
  }

  let discount = 0;
  if (discountRaw) {
    if (!/^\d+$/.test(discountRaw)) return { error: "Enter the discount in whole rupees." };
    discount = Number(discountRaw);
    if (!Number.isSafeInteger(discount) || discount > 100000000) {
      return { error: "Discount is too large." };
    }
  }

  try {
    const saleId = await db.$transaction(async (tx) => {
      // Customer: existing, new, or none.
      let customerId: string | null = null;
      let customerName: string | null = null;
      if (isNewCustomer) {
        const phone = normalizePhone(newCustomerPhoneRaw);
        const duplicate = await tx.customer.findFirst({
          where: { shopId: shop.id, phone },
          select: { id: true },
        });
        if (duplicate) {
          throw new SaleError(
            "A customer with this mobile number already exists. Choose that customer.",
          );
        }
        const created = await tx.customer.create({
          data: { shopId: shop.id, name: newCustomerName, phone },
        });
        customerId = created.id;
        customerName = created.name;
      } else if (customerIdRaw) {
        const customer = await tx.customer.findFirst({
          where: { id: customerIdRaw, shopId: shop.id },
          select: { id: true, name: true },
        });
        if (!customer) throw new SaleError("Customer not found.");
        customerId = customer.id;
        customerName = customer.name;
      }

      // Products and stock check.
      const ids = wanted.map((w) => w.productId);
      const products = await tx.product.findMany({
        where: { shopId: shop.id, id: { in: ids } },
      });
      const byId = new Map(products.map((p) => [p.id, p]));

      const lines = wanted.map((w) => {
        const p = byId.get(w.productId);
        if (!p) throw new SaleError("A product in the cart was not found. Remove it and try again.");
        if (p.archived) {
          throw new SaleError(`${p.name} is archived. Remove it from the sale.`);
        }
        const qty = parseQty(w.qty, p.unit);
        if ("error" in qty) throw new SaleError(`${p.name}: ${qty.error}`);
        if (qty.milli > p.stockMilli) {
          throw new SaleError(
            p.stockMilli <= 0
              ? `${p.name} is out of stock.`
              : `Only ${formatQty(p.stockMilli, p.unit)} of ${p.name} is in stock.`,
          );
        }
        const lineTotal = lineTotalFor(qty.milli, p.price);
        if (lineTotal <= 0) throw new SaleError(`The amount for ${p.name} is too small.`);
        return {
          productId: p.id,
          name: p.name,
          unit: p.unit,
          qtyMilli: qty.milli,
          rate: p.price,
          costPrice: p.costPrice,
          lineTotal,
        };
      });

      const subTotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
      if (discount > subTotal) {
        throw new SaleError("Discount cannot be more than the bill amount.");
      }
      const total = subTotal - discount;

      // Bill number inside the transaction.
      const last = await tx.sale.findFirst({
        where: { shopId: shop.id },
        orderBy: { billNo: "desc" },
        select: { billNo: true },
      });
      const billNo = (last?.billNo ?? 0) + 1;
      const billText = billNoText(billNo);

      const sale = await tx.sale.create({
        data: {
          shopId: shop.id,
          billNo,
          customerId,
          customerName,
          date,
          paymentMode,
          subTotal,
          discount,
          total,
          note: note || null,
          items: {
            create: lines.map((l) => ({
              productId: l.productId,
              name: l.name,
              unit: l.unit,
              qtyMilli: l.qtyMilli,
              rate: l.rate,
              costPrice: l.costPrice,
              lineTotal: l.lineTotal,
            })),
          },
          moves: {
            create: lines.map((l) => ({
              shopId: shop.id,
              productId: l.productId,
              type: "SALE",
              qtyMilli: -l.qtyMilli,
              date,
              note: `Bill ${billText}`,
            })),
          },
        },
      });

      // Take stock out. The conditional update makes overselling impossible.
      for (const l of lines) {
        const res = await tx.product.updateMany({
          where: { id: l.productId, shopId: shop.id, stockMilli: { gte: l.qtyMilli } },
          data: { stockMilli: { decrement: l.qtyMilli } },
        });
        if (res.count !== 1) {
          const fresh = await tx.product.findUnique({
            where: { id: l.productId },
            select: { stockMilli: true, unit: true },
          });
          throw new SaleError(
            fresh
              ? `Only ${formatQty(Math.max(fresh.stockMilli, 0), fresh.unit)} of ${l.name} is in stock.`
              : `${l.name} is out of stock.`,
          );
        }
      }

      // Udhaar sale writes exactly one linked khata entry.
      if (paymentMode === "UDHAAR") {
        await tx.entry.create({
          data: {
            customerId: customerId!,
            type: "UDHAAR",
            amount: total,
            date,
            note: `Bill ${billText}${note ? ` · ${note}` : ""}`,
            saleId: sale.id,
          },
        });
      }

      return sale.id;
    });

    revalidateSales(isNewCustomer ? undefined : customerIdRaw || null);
    return { saleId, savedAt: Date.now() };
  } catch (err) {
    if (err instanceof SaleError) return { error: err.message };
    console.error(err);
    return { error: "The sale could not be saved. Try again." };
  }
}

/** Delete a bill: stock back, linked khata entry removed, sale row gone. Blocked for returned bills and for udhaar bills with a later payment. */
export async function deleteSaleAction(
  saleId: string,
  _prev: SaleActionState,
  _formData: FormData,
): Promise<SaleActionState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  let customerId: string | null = null;
  try {
    customerId = await db.$transaction(async (tx) => {
      const sale = await tx.sale.findFirst({
        where: { id: saleId, shopId: shop.id },
        include: { items: true, khataEntry: true },
      });
      if (!sale) throw new SaleError("Bill not found.");
      if (sale.status === "RETURNED") throw new SaleError("Returned bills cannot be deleted.");

      const entry = sale.khataEntry;
      if (entry && sale.customerId) {
        const later = await tx.entry.count({
          where: {
            customerId: sale.customerId,
            type: "PAYMENT",
            id: { not: entry.id },
            OR: [
              { date: { gt: entry.date } },
              { date: entry.date, createdAt: { gt: entry.createdAt } },
            ],
          },
        });
        if (later > 0) {
          throw new SaleError(
            "A payment was recorded after this udhaar bill. It cannot be deleted.",
          );
        }
      }

      // Put stock back for every item that still has a product.
      for (const item of sale.items) {
        if (!item.productId) continue;
        await tx.product.updateMany({
          where: { id: item.productId, shopId: shop.id },
          data: { stockMilli: { increment: item.qtyMilli } },
        });
      }
      const moves = sale.items
        .filter((i) => i.productId)
        .map((i) => ({
          shopId: shop.id,
          productId: i.productId!,
          type: "SALE_DELETE",
          qtyMilli: i.qtyMilli,
          date: todayStr(),
          note: `Bill ${billNoText(sale.billNo)} deleted`,
          saleId: sale.id,
        }));
      if (moves.length > 0) await tx.stockMove.createMany({ data: moves });

      if (entry) await tx.entry.delete({ where: { id: entry.id } });
      await tx.sale.delete({ where: { id: sale.id } });
      return sale.customerId;
    });

  } catch (err) {
    if (err instanceof SaleError) return { error: err.message };
    console.error(err);
    return { error: "The bill could not be deleted. Try again." };
  }

  revalidateSales(customerId);
  redirect("/sales");
}

/** Full return of a bill: stock back, linked udhaar entry removed, bill marked RETURNED. Blocked when a later payment exists. */
export async function returnSaleAction(
  saleId: string,
  _prev: SaleActionState,
  _formData: FormData,
): Promise<SaleActionState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  try {
    const customerId = await db.$transaction(async (tx) => {
      const sale = await tx.sale.findFirst({
        where: { id: saleId, shopId: shop.id },
        include: { items: true, khataEntry: true },
      });
      if (!sale) throw new SaleError("Bill not found.");
      if (sale.status === "RETURNED") throw new SaleError("This bill is already returned.");

      const entry = sale.khataEntry;
      if (entry && sale.customerId) {
        const later = await tx.entry.count({
          where: {
            customerId: sale.customerId,
            type: "PAYMENT",
            id: { not: entry.id },
            OR: [
              { date: { gt: entry.date } },
              { date: entry.date, createdAt: { gt: entry.createdAt } },
            ],
          },
        });
        if (later > 0) {
          throw new SaleError(
            "A payment was recorded after this udhaar bill. It cannot be returned.",
          );
        }
      }

      // Put stock back for every item that still has a product.
      for (const item of sale.items) {
        if (!item.productId) continue;
        await tx.product.updateMany({
          where: { id: item.productId, shopId: shop.id },
          data: { stockMilli: { increment: item.qtyMilli } },
        });
      }
      const moves = sale.items
        .filter((i) => i.productId)
        .map((i) => ({
          shopId: shop.id,
          productId: i.productId!,
          type: "SALE_RETURN",
          qtyMilli: i.qtyMilli,
          date: todayStr(),
          note: `Bill ${billNoText(sale.billNo)} returned`,
          saleId: sale.id,
        }));
      if (moves.length > 0) await tx.stockMove.createMany({ data: moves });

      if (entry) await tx.entry.delete({ where: { id: entry.id } });
      await tx.sale.update({
        where: { id: sale.id },
        data: { status: "RETURNED", returnedAt: new Date() },
      });
      return sale.customerId;
    });

    revalidateSales(customerId);
  } catch (err) {
    if (err instanceof SaleError) return { error: err.message };
    console.error(err);
    return { error: "The bill could not be returned. Try again." };
  }

  revalidatePath(`/sales/${saleId}`);
  redirect(`/sales/${saleId}`);
}
