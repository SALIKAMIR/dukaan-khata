import { db } from "@/lib/db";
import { pad2, toDateStr, todayStr } from "@/lib/format";

export const REPORT_RANGES = ["this_month", "last_month", "last_6_months"] as const;
export type ReportRangeKey = (typeof REPORT_RANGES)[number];

export function isReportRange(value: string): value is ReportRangeKey {
  return (REPORT_RANGES as readonly string[]).includes(value);
}

export function rangeLabel(key: ReportRangeKey): string {
  if (key === "this_month") return "This month";
  if (key === "last_month") return "Last month";
  return "Last 6 months";
}

/** Inclusive date bounds for a preset. */
export function rangeBounds(
  key: ReportRangeKey,
  today = todayStr(),
): { from: string; to: string } {
  const [y, m] = today.split("-").map(Number);
  if (key === "this_month") {
    return { from: `${y}-${pad2(m)}-01`, to: today };
  }
  if (key === "last_month") {
    return {
      from: toDateStr(new Date(y, m - 2, 1)),
      to: toDateStr(new Date(y, m - 1, 0)),
    };
  }
  return { from: toDateStr(new Date(y, m - 6, 1)), to: today };
}

export type ReportTopItem = {
  key: string;
  name: string;
  unit: string;
  qtyMilli: number;
  revenue: number;
};

export type ReportTopCustomer = {
  id: string;
  name: string;
  phone: string;
  total: number;
  bills: number;
};

export type ReportModeRow = {
  mode: string;
  label: string;
  amount: number;
  bills: number;
};

export type ShopReport = {
  range: ReportRangeKey;
  label: string;
  from: string;
  to: string;
  salesTotal: number;
  profit: number;
  bills: number;
  udhaarTotal: number;
  topItems: ReportTopItem[];
  topCustomers: ReportTopCustomer[];
  modes: ReportModeRow[];
};

/**
 * Shop report for a date preset. Only completed sales count.
 * Sales = sum of bill totals after discount.
 * Profit = bill total − sum of (qty × costPrice at the time of sale).
 * Top items are ranked by quantity sold.
 */
export async function getShopReport(
  shopId: string,
  range: ReportRangeKey,
): Promise<ShopReport> {
  const { from, to } = rangeBounds(range);
  const today = todayStr();
  const effectiveTo = to > today ? today : to;

  const sales = await db.sale.findMany({
    where: { shopId, status: "COMPLETED", date: { gte: from, lte: effectiveTo } },
    select: {
      total: true,
      paymentMode: true,
      customerId: true,
      customerName: true,
      customer: { select: { id: true, name: true, phone: true } },
      items: {
        select: {
          productId: true,
          name: true,
          unit: true,
          qtyMilli: true,
          costPrice: true,
          lineTotal: true,
        },
      },
    },
  });

  let salesTotal = 0;
  let costTotal = 0;
  const itemMap = new Map<string, ReportTopItem>();
  const custMap = new Map<string, ReportTopCustomer>();
  const modeMap = new Map<string, ReportModeRow>([
    ["CASH", { mode: "CASH", label: "Cash", amount: 0, bills: 0 }],
    ["UPI", { mode: "UPI", label: "UPI", amount: 0, bills: 0 }],
    ["UDHAAR", { mode: "UDHAAR", label: "Udhaar", amount: 0, bills: 0 }],
  ]);

  for (const s of sales) {
    salesTotal += s.total;
    const m = modeMap.get(s.paymentMode);
    if (m) {
      m.amount += s.total;
      m.bills += 1;
    }
    for (const it of s.items) {
      costTotal += (it.qtyMilli * it.costPrice) / 1000;
      const key = it.productId ?? `${it.name}|${it.unit}`;
      const cur = itemMap.get(key);
      if (cur) {
        cur.qtyMilli += it.qtyMilli;
        cur.revenue += it.lineTotal;
      } else {
        itemMap.set(key, {
          key,
          name: it.name,
          unit: it.unit,
          qtyMilli: it.qtyMilli,
          revenue: it.lineTotal,
        });
      }
    }
    if (s.customerId) {
      const cur = custMap.get(s.customerId);
      const name = s.customer?.name ?? s.customerName ?? "Customer";
      const phone = s.customer?.phone ?? "";
      if (cur) {
        cur.total += s.total;
        cur.bills += 1;
      } else {
        custMap.set(s.customerId, { id: s.customerId, name, phone, total: s.total, bills: 1 });
      }
    }
  }

  return {
    range,
    label: rangeLabel(range),
    from,
    to: effectiveTo,
    salesTotal,
    profit: Math.round(salesTotal - costTotal),
    bills: sales.length,
    udhaarTotal: modeMap.get("UDHAAR")?.amount ?? 0,
    topItems: Array.from(itemMap.values())
      .sort((a, b) => b.qtyMilli - a.qtyMilli || b.revenue - a.revenue)
      .slice(0, 5),
    topCustomers: Array.from(custMap.values())
      .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
      .slice(0, 5),
    modes: Array.from(modeMap.values()),
  };
}
