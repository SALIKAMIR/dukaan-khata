import { db } from "@/lib/db";
import { formatQty } from "@/lib/stock";

export const PAYMENT_MODES = ["CASH", "UPI", "UDHAAR"] as const;
export type PaymentMode = (typeof PAYMENT_MODES)[number];

export function isPaymentMode(value: string): value is PaymentMode {
  return (PAYMENT_MODES as readonly string[]).includes(value);
}

export function paymentLabel(mode: string): string {
  if (mode === "CASH") return "Cash";
  if (mode === "UPI") return "UPI";
  if (mode === "UDHAAR") return "Udhaar";
  return mode;
}

/** Bill number shown as 0001. */
export function billNoText(billNo: number): string {
  return String(billNo).padStart(4, "0");
}

/** Line total in whole rupees. Decimal quantities round to the nearest rupee. */
export function lineTotalFor(qtyMilli: number, rate: number): number {
  return Math.round((qtyMilli * rate) / 1000);
}

export type SaleListRow = {
  id: string;
  billNo: number;
  date: string;
  createdAt: Date;
  customerId: string | null;
  customerName: string | null;
  paymentMode: string;
  total: number;
  status: string;
  itemCount: number;
  summary: string;
  onKhata: boolean;
};

export function itemsSummary(items: { name: string; qtyMilli: number; unit: string }[]): string {
  if (items.length === 0) return "";
  const first = `${items[0].name} ${formatQty(items[0].qtyMilli, items[0].unit)}`;
  if (items.length === 1) return first;
  if (items.length === 2) {
    return `${first}, ${items[1].name} ${formatQty(items[1].qtyMilli, items[1].unit)}`;
  }
  return `${first} +${items.length - 1} more`;
}

/** Sales list, newest first. */
export async function getSales(shopId: string): Promise<SaleListRow[]> {
  const sales = await db.sale.findMany({
    where: { shopId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      billNo: true,
      date: true,
      createdAt: true,
      customerId: true,
      customerName: true,
      paymentMode: true,
      total: true,
      status: true,
      items: { select: { name: true, qtyMilli: true, unit: true }, orderBy: { id: "asc" } },
      khataEntry: { select: { id: true } },
      customer: { select: { name: true } },
    },
  });

  return sales.map((s) => ({
    id: s.id,
    billNo: s.billNo,
    date: s.date,
    createdAt: s.createdAt,
    customerId: s.customerId,
    customerName: s.customer?.name ?? s.customerName,
    paymentMode: s.paymentMode,
    total: s.total,
    status: s.status,
    itemCount: s.items.length,
    summary: itemsSummary(s.items),
    onKhata: s.paymentMode === "UDHAAR" && !!s.khataEntry,
  }));
}

export type SaleItemRow = {
  id: string;
  productId: string | null;
  name: string;
  unit: string;
  qtyMilli: number;
  rate: number;
  costPrice: number;
  lineTotal: number;
};

export type SaleDetail = {
  id: string;
  billNo: number;
  date: string;
  createdAt: Date;
  paymentMode: string;
  subTotal: number;
  discount: number;
  total: number;
  note: string | null;
  status: string;
  returnedAt: Date | null;
  customerId: string | null;
  customerName: string | null;
  customerPhone: string | null;
  customerAddress: string | null;
  khataEntryId: string | null;
  items: SaleItemRow[];
};

export async function getSale(shopId: string, saleId: string): Promise<SaleDetail | null> {
  const s = await db.sale.findFirst({
    where: { id: saleId, shopId },
    include: {
      items: { orderBy: { id: "asc" } },
      customer: { select: { id: true, name: true, phone: true, address: true } },
      khataEntry: { select: { id: true } },
    },
  });
  if (!s) return null;

  return {
    id: s.id,
    billNo: s.billNo,
    date: s.date,
    createdAt: s.createdAt,
    paymentMode: s.paymentMode,
    subTotal: s.subTotal,
    discount: s.discount,
    total: s.total,
    note: s.note,
    status: s.status,
    returnedAt: s.returnedAt,
    customerId: s.customer?.id ?? s.customerId,
    customerName: s.customer?.name ?? s.customerName,
    customerPhone: s.customer?.phone ?? null,
    customerAddress: s.customer?.address ?? null,
    khataEntryId: s.khataEntry?.id ?? null,
    items: s.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      name: i.name,
      unit: i.unit,
      qtyMilli: i.qtyMilli,
      rate: i.rate,
      costPrice: i.costPrice,
      lineTotal: i.lineTotal,
    })),
  };
}

/** Next bill number for display. The action recalculates it inside the transaction. */
export async function getNextBillNo(shopId: string): Promise<number> {
  const last = await db.sale.findFirst({
    where: { shopId },
    orderBy: { billNo: "desc" },
    select: { billNo: true },
  });
  return (last?.billNo ?? 0) + 1;
}

/**
 * True when a PAYMENT entry exists in the customer's khata after the given
 * udhaar entry (in date + creation order). Such a sale cannot be deleted or
 * returned, so a paid udhaar is never removed or counted twice.
 */
export async function hasPaymentAfterEntry(
  customerId: string,
  entry: { id: string; date: string; createdAt: Date },
): Promise<boolean> {
  const count = await db.entry.count({
    where: {
      customerId,
      type: "PAYMENT",
      id: { not: entry.id },
      OR: [
        { date: { gt: entry.date } },
        { date: entry.date, createdAt: { gt: entry.createdAt } },
      ],
    },
  });
  return count > 0;
}

export async function saleHasLaterPayment(sale: {
  customerId: string | null;
  khataEntry: { id: string; date: string; createdAt: Date } | null;
}): Promise<boolean> {
  if (!sale.customerId || !sale.khataEntry) return false;
  return hasPaymentAfterEntry(sale.customerId, sale.khataEntry);
}

/** Most recent bills for the dashboard. */
export async function getRecentSales(shopId: string, take = 5): Promise<SaleListRow[]> {
  return (await getSales(shopId)).slice(0, take);
}

export type CustomerPurchase = {
  id: string;
  billNo: number;
  date: string;
  paymentMode: string;
  total: number;
  status: string;
  summary: string;
};

/** Purchase history for a customer, newest first, with total bought and last purchase date. */
export async function getCustomerPurchases(
  shopId: string,
  customerId: string,
): Promise<{ purchases: CustomerPurchase[]; totalBought: number; lastPurchase: string | null }> {
  const sales = await db.sale.findMany({
    where: { shopId, customerId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      billNo: true,
      date: true,
      paymentMode: true,
      total: true,
      status: true,
      items: { select: { name: true, qtyMilli: true, unit: true }, orderBy: { id: "asc" } },
    },
  });
  const completed = sales.filter((s) => s.status === "COMPLETED");
  return {
    purchases: sales.map((s) => ({
      id: s.id,
      billNo: s.billNo,
      date: s.date,
      paymentMode: s.paymentMode,
      total: s.total,
      status: s.status,
      summary: itemsSummary(s.items),
    })),
    totalBought: completed.reduce((sum, s) => sum + s.total, 0),
    lastPurchase: completed[0]?.date ?? null,
  };
}

/** For a saved sale: true when its linked udhaar entry has a later PAYMENT. */
export async function getSaleHasLaterPayment(shopId: string, saleId: string): Promise<boolean> {
  const sale = await db.sale.findFirst({
    where: { id: saleId, shopId },
    select: {
      customerId: true,
      khataEntry: { select: { id: true, date: true, createdAt: true } },
    },
  });
  if (!sale) return false;
  return saleHasLaterPayment(sale);
}
