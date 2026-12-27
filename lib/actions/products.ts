"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getShop } from "@/lib/auth";
import { isValidDateStr, todayStr } from "@/lib/format";
import { isUnit, parseQty, unitLabel } from "@/lib/stock";

export type ProductState = { error?: string; saved?: boolean; savedAt?: number };
export type RestockState = { error?: string; saved?: boolean; savedAt?: number };

function parseWholeMoney(raw: string, label: string, min: number): { value: number } | { error: string } {
  const text = raw.trim();
  if (!text) return { error: `Enter the ${label}.` };
  if (!/^\d+$/.test(text)) return { error: `Enter the ${label} in whole rupees.` };
  const value = Number(text);
  if (!Number.isSafeInteger(value)) return { error: `Enter the ${label} in whole rupees.` };
  if (value < min) {
    return { error: min <= 0 ? `Enter the ${label}.` : `The ${label} must be more than zero.` };
  }
  if (value > 100000000) return { error: `The ${label} is too large.` };
  return { value };
}

function parseOptionalLimit(raw: string): { value: number | null } | { error: string } {
  const text = raw.trim();
  if (!text) return { value: null };
  if (!/^\d+$/.test(text)) return { error: "Enter the low stock limit in whole units." };
  const value = Number(text);
  if (!Number.isSafeInteger(value) || value > 1000000) return { error: "Low stock limit is too large." };
  return { value };
}

type ProductFields = {
  name: string;
  category: string | null;
  unit: string;
  price: number;
  costPrice: number;
  lowStockLimit: number | null;
  sku: string | null;
};

function parseProductForm(formData: FormData): { data: ProductFields } | { error: string } {
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const unit = String(formData.get("unit") ?? "").trim();
  const sku = String(formData.get("sku") ?? "").trim().toUpperCase();
  const priceRaw = String(formData.get("price") ?? "");
  const costRaw = String(formData.get("costPrice") ?? "");
  const limitRaw = String(formData.get("lowStockLimit") ?? "");

  if (!name) return { error: "Enter the product name." };
  if (name.length > 80) return { error: "Product name is too long." };
  if (category.length > 40) return { error: "Category is too long." };
  if (!isUnit(unit)) return { error: "Choose a unit." };
  if (sku.length > 40) return { error: "SKU is too long." };
  if (sku && !/^[A-Z0-9-]+$/.test(sku)) {
    return { error: "Use only letters, numbers and dashes in the SKU." };
  }

  const price = parseWholeMoney(priceRaw, "selling price", 1);
  if ("error" in price) return price;
  const cost = parseWholeMoney(costRaw, "cost price", 0);
  if ("error" in cost) return cost;
  const limit = parseOptionalLimit(limitRaw);
  if ("error" in limit) return limit;

  return {
    data: {
      name,
      category: category || null,
      unit,
      price: price.value,
      costPrice: cost.value,
      lowStockLimit: limit.value,
      sku: sku || null,
    },
  };
}

function revalidateCatalog() {
  revalidatePath("/products");
  revalidatePath("/sales/new");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
}

export async function createProductAction(
  _prev: ProductState,
  formData: FormData,
): Promise<ProductState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const parsed = parseProductForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  const unit = parsed.data.unit;
  const stockRaw = String(formData.get("stockQty") ?? "").trim();
  let stockMilli = 0;
  if (stockRaw) {
    const qty = parseQty(stockRaw, unit, { allowZero: true });
    if ("error" in qty) return { error: qty.error };
    stockMilli = qty.milli;
  }

  const today = todayStr();
  await db.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: { ...parsed.data, shopId: shop.id, stockMilli },
    });
    if (stockMilli > 0) {
      await tx.stockMove.create({
        data: {
          shopId: shop.id,
          productId: product.id,
          type: "RESTOCK",
          qtyMilli: stockMilli,
          note: "Opening stock",
          date: today,
        },
      });
    }
  });

  revalidateCatalog();
  return { saved: true, savedAt: Date.now() };
}

export async function updateProductAction(
  productId: string,
  _prev: ProductState,
  formData: FormData,
): Promise<ProductState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const existing = await db.product.findFirst({ where: { id: productId, shopId: shop.id } });
  if (!existing) return { error: "Product not found." };

  const parsed = parseProductForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  if (existing.unit !== parsed.data.unit && existing.stockMilli % 1000 !== 0) {
    const decimals = parsed.data.unit === "PIECE" || parsed.data.unit === "PACKET";
    if (decimals) {
      return {
        error: `Stock is in ${unitLabel(existing.unit)} with decimals. Change the stock count before switching to ${unitLabel(parsed.data.unit)}.`,
      };
    }
  }

  await db.product.update({ where: { id: existing.id }, data: parsed.data });

  revalidateCatalog();
  return { saved: true, savedAt: Date.now() };
}

export async function archiveProductAction(
  productId: string,
  archived: boolean,
  _prev: ProductState,
  _formData: FormData,
): Promise<ProductState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const existing = await db.product.findFirst({ where: { id: productId, shopId: shop.id } });
  if (!existing) return { error: "Product not found." };

  await db.product.update({ where: { id: existing.id }, data: { archived } });

  revalidateCatalog();
  return { saved: true, savedAt: Date.now() };
}

export async function deleteProductAction(
  productId: string,
  _prev: ProductState,
  _formData: FormData,
): Promise<ProductState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const existing = await db.product.findFirst({ where: { id: productId, shopId: shop.id } });
  if (!existing) return { error: "Product not found." };

  await db.product.delete({ where: { id: existing.id } });

  revalidateCatalog();
  return { saved: true, savedAt: Date.now() };
}

export async function restockAction(
  productId: string,
  _prev: RestockState,
  formData: FormData,
): Promise<RestockState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const existing = await db.product.findFirst({ where: { id: productId, shopId: shop.id } });
  if (!existing) return { error: "Product not found." };

  const qtyRaw = String(formData.get("qty") ?? "");
  const costRaw = String(formData.get("costPrice") ?? "").trim();
  const supplier = String(formData.get("supplier") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();

  const qty = parseQty(qtyRaw, existing.unit);
  if ("error" in qty) return { error: qty.error };
  if (qty.milli > 1000000000) return { error: "Quantity is too large." };

  let newCost: number | null = null;
  if (costRaw) {
    const cost = parseWholeMoney(costRaw, "cost price", 0);
    if ("error" in cost) return cost;
    newCost = cost.value;
  }
  if (supplier.length > 80) return { error: "Supplier name is too long." };
  if (note.length > 120) return { error: "Note is too long." };
  if (!isValidDateStr(date)) return { error: "Enter a valid date." };
  if (date > todayStr()) return { error: "Date cannot be in the future." };

  await db.$transaction(async (tx) => {
    await tx.stockMove.create({
      data: {
        shopId: shop.id,
        productId: existing.id,
        type: "RESTOCK",
        qtyMilli: qty.milli,
        note: note || null,
        supplier: supplier || null,
        date,
      },
    });
    await tx.product.update({
      where: { id: existing.id },
      data: {
        stockMilli: { increment: qty.milli },
        ...(newCost !== null ? { costPrice: newCost } : {}),
      },
    });
  });

  revalidateCatalog();
  return { saved: true, savedAt: Date.now() };
}
