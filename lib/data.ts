import { db } from "@/lib/db";
import {
  addDaysStr,
  lastNMonthKeys,
  monthKey,
  monthLabel,
  toDateStr,
  todayStr,
} from "@/lib/format";
import { buildReminderMessage } from "@/lib/whatsapp";

export type CustomerBalance = {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  note: string | null;
  reminderDate: string | null;
  createdAt: Date;
  totalUdhaar: number;
  totalPaid: number;
  balance: number;
  lastEntryDate: string | null;
  lastPaymentDate: string | null;
};

type EntryLite = { type: string; amount: number; date: string };

function summarize(entries: EntryLite[]) {
  let totalUdhaar = 0;
  let totalPaid = 0;
  let lastEntryDate: string | null = null;
  let lastPaymentDate: string | null = null;
  for (const e of entries) {
    if (e.type === "UDHAAR") totalUdhaar += e.amount;
    else totalPaid += e.amount;
    if (!lastEntryDate || e.date > lastEntryDate) lastEntryDate = e.date;
    if (e.type === "PAYMENT" && (!lastPaymentDate || e.date > lastPaymentDate)) {
      lastPaymentDate = e.date;
    }
  }
  return { totalUdhaar, totalPaid, balance: totalUdhaar - totalPaid, lastEntryDate, lastPaymentDate };
}

export async function getCustomersWithBalance(shopId: string): Promise<CustomerBalance[]> {
  const customers = await db.customer.findMany({
    where: { shopId },
    include: { entries: { select: { type: true, amount: true, date: true } } },
    orderBy: { createdAt: "desc" },
  });

  return customers.map((c) => {
    const s = summarize(c.entries);
    return {
      id: c.id,
      name: c.name,
      phone: c.phone,
      address: c.address,
      note: c.note,
      reminderDate: c.reminderDate,
      createdAt: c.createdAt,
      ...s,
    };
  });
}

export async function getCustomerBalance(shopId: string, customerId: string): Promise<CustomerBalance | null> {
  const c = await db.customer.findFirst({
    where: { id: customerId, shopId },
    include: { entries: { select: { type: true, amount: true, date: true } } },
  });
  if (!c) return null;
  const s = summarize(c.entries);
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    address: c.address,
    note: c.note,
    reminderDate: c.reminderDate,
    createdAt: c.createdAt,
    ...s,
  };
}

export type LedgerEntry = {
  id: string;
  type: string;
  amount: number;
  note: string | null;
  date: string;
  createdAt: Date;
  runningBalance: number;
};

/** Ledger newest first, with balance after each entry. */
export async function getLedger(
  shopId: string,
  customerId: string,
): Promise<{ customer: CustomerBalance; entries: LedgerEntry[] } | null> {
  const c = await db.customer.findFirst({
    where: { id: customerId, shopId },
    include: {
      entries: { orderBy: [{ date: "desc" }, { createdAt: "desc" }] },
    },
  });
  if (!c) return null;

  const s = summarize(c.entries);
  let running = s.balance;
  const entries: LedgerEntry[] = c.entries.map((e) => {
    const row: LedgerEntry = {
      id: e.id,
      type: e.type,
      amount: e.amount,
      note: e.note,
      date: e.date,
      createdAt: e.createdAt,
      runningBalance: running,
    };
    running -= e.type === "UDHAAR" ? e.amount : -e.amount;
    return row;
  });

  return {
    customer: {
      id: c.id,
      name: c.name,
      phone: c.phone,
      address: c.address,
      note: c.note,
      reminderDate: c.reminderDate,
      createdAt: c.createdAt,
      ...s,
    },
    entries,
  };
}

export type RecentEntry = {
  id: string;
  customerId: string;
  customerName: string;
  type: string;
  amount: number;
  note: string | null;
  date: string;
  createdAt: Date;
};

export async function getRecentEntries(shopId: string, take = 8): Promise<RecentEntry[]> {
  const entries = await db.entry.findMany({
    where: { customer: { shopId } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take,
    include: { customer: { select: { id: true, name: true } } },
  });
  return entries.map((e) => ({
    id: e.id,
    customerId: e.customer.id,
    customerName: e.customer.name,
    type: e.type,
    amount: e.amount,
    note: e.note,
    date: e.date,
    createdAt: e.createdAt,
  }));
}

export type OverdueCustomer = CustomerBalance & { daysPastDue: number };

export function getOverdue(
  customers: CustomerBalance[],
  today = todayStr(),
): OverdueCustomer[] {
  return customers
    .filter((c) => c.balance > 0 && c.reminderDate && c.reminderDate < today)
    .map((c) => {
      const due = new Date(c.reminderDate + "T00:00:00").getTime();
      const now = new Date(today + "T00:00:00").getTime();
      return { ...c, daysPastDue: Math.round((now - due) / 86400000) };
    })
    .sort((a, b) => b.daysPastDue - a.daysPastDue);
}

export type TopItem = {
  key: string;
  name: string;
  unit: string;
  qtyMilli: number;
  amount: number;
};

export type DashboardData = {
  customers: CustomerBalance[];
  totalBaaki: number;
  customersWithBaaki: number;
  collectedToday: number;
  collectedThisMonth: number;
  todaySalesTotal: number;
  todaySalesCount: number;
  topItems: TopItem[];
  recent: RecentEntry[];
  overdue: OverdueCustomer[];
};

export async function getDashboardData(shopId: string): Promise<DashboardData> {
  const today = todayStr();
  const monthStart = monthKey(today) + "-01";
  const since = addDaysStr(today, -29);

  const [customers, recent, todayAgg, monthAgg, todaySales, itemRows] = await Promise.all([
    getCustomersWithBalance(shopId),
    getRecentEntries(shopId, 8),
    db.entry.aggregate({
      _sum: { amount: true },
      where: { type: "PAYMENT", date: today, customer: { shopId } },
    }),
    db.entry.aggregate({
      _sum: { amount: true },
      where: {
        type: "PAYMENT",
        date: { gte: monthStart, lte: today },
        customer: { shopId },
      },
    }),
    db.sale.aggregate({
      _sum: { total: true },
      _count: { _all: true },
      where: { shopId, status: "COMPLETED", date: today },
    }),
    db.saleItem.findMany({
      where: {
        sale: { shopId, status: "COMPLETED", date: { gte: since, lte: today } },
      },
      select: { productId: true, name: true, unit: true, qtyMilli: true, lineTotal: true },
    }),
  ]);

  const withBaaki = customers.filter((c) => c.balance > 0);
  const totalBaaki = withBaaki.reduce((sum, c) => sum + c.balance, 0);

  // Top items by amount sold in the last 30 days.
  const grouped = new Map<string, TopItem>();
  for (const r of itemRows) {
    const key = r.productId ?? `${r.name}|${r.unit}`;
    const cur = grouped.get(key);
    if (cur) {
      cur.qtyMilli += r.qtyMilli;
      cur.amount += r.lineTotal;
    } else {
      grouped.set(key, {
        key,
        name: r.name,
        unit: r.unit,
        qtyMilli: r.qtyMilli,
        amount: r.lineTotal,
      });
    }
  }
  const topItems = Array.from(grouped.values())
    .sort((a, b) => b.amount - a.amount || a.name.localeCompare(b.name))
    .slice(0, 5);

  return {
    customers,
    totalBaaki,
    customersWithBaaki: withBaaki.length,
    collectedToday: todayAgg._sum.amount ?? 0,
    collectedThisMonth: monthAgg._sum.amount ?? 0,
    todaySalesTotal: todaySales._sum.total ?? 0,
    todaySalesCount: todaySales._count._all,
    topItems,
    recent,
    overdue: getOverdue(customers, today),
  };
}

export type MonthSummary = {
  key: string;
  given: number;
  received: number;
};

export async function getReportData(shopId: string): Promise<{
  months: MonthSummary[];
  customers: CustomerBalance[];
  topCustomers: CustomerBalance[];
}> {
  const keys = lastNMonthKeys(6);
  const first = keys[0] + "-01";

  const [entries, customers] = await Promise.all([
    db.entry.findMany({
      where: { date: { gte: first }, customer: { shopId } },
      select: { type: true, amount: true, date: true },
    }),
    getCustomersWithBalance(shopId),
  ]);

  const byMonth = new Map<string, MonthSummary>();
  for (const k of keys) byMonth.set(k, { key: k, given: 0, received: 0 });
  for (const e of entries) {
    const k = monthKey(e.date);
    const m = byMonth.get(k);
    if (!m) continue;
    if (e.type === "UDHAAR") m.given += e.amount;
    else m.received += e.amount;
  }

  const topCustomers = customers
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 5);

  return {
    months: keys.map((k) => byMonth.get(k)!),
    customers,
    topCustomers,
  };
}

export async function getAllEntriesForExport(shopId: string) {
  return db.entry.findMany({
    where: { customer: { shopId } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: { customer: { select: { name: true, phone: true } } },
  });
}

export type BalancePoint = { key: string; label: string; balance: number };

/** Outstanding baaki at the end of each of the last n months. */
export function getBalanceSeriesFromEntries(
  entries: { type: string; amount: number; date: string }[],
  months = 6,
): BalancePoint[] {
  const keys = lastNMonthKeys(months);
  const today = todayStr();
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));

  return keys.map((k) => {
    const [y, m] = k.split("-").map(Number);
    const monthEnd = toDateStr(new Date(y, m, 0));
    const cutoff = monthEnd > today ? today : monthEnd;
    let bal = 0;
    for (const e of sorted) {
      if (e.date <= cutoff) bal += e.type === "UDHAAR" ? e.amount : -e.amount;
    }
    return { key: k, label: monthLabel(k), balance: Math.max(bal, 0) };
  });
}

export async function getBalanceSeries(shopId: string, months = 6): Promise<BalancePoint[]> {
  const entries = await db.entry.findMany({
    where: { customer: { shopId }, date: { lte: todayStr() } },
    select: { type: true, amount: true, date: true },
  });
  return getBalanceSeriesFromEntries(entries, months);
}

export type LandingData = {
  shopName: string;
  totalBaaki: number;
  customers: number;
  collectedThisMonth: number;
  months: MonthSummary[];
  balance: BalancePoint[];
  recent: RecentEntry[];
  featured: {
    name: string;
    phone: string;
    balance: number;
    entries: LedgerEntry[];
    preview: LedgerEntry[];
  } | null;
  reminderText: string;
};

/** Live sample numbers for the landing page, taken from the sample shop. */
export async function getLandingData(): Promise<LandingData | null> {
  let shop = await db.shop.findUnique({ where: { email: "shop@dukankhata.app" } });
  if (!shop) shop = await db.shop.findFirst({ orderBy: { createdAt: "asc" } });
  if (!shop) return null;

  const [dash, report] = await Promise.all([
    getDashboardData(shop.id),
    getReportData(shop.id),
  ]);

  const entries = await db.entry.findMany({
    where: { customer: { shopId: shop.id }, date: { lte: todayStr() } },
    select: { type: true, amount: true, date: true },
  });
  const balance = getBalanceSeriesFromEntries(entries, 6);

  const top = [...dash.customers]
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)[0];

  let featured: LandingData["featured"] = null;
  if (top) {
    const ledger = await getLedger(shop.id, top.id);
    if (ledger) {
      featured = {
        name: top.name,
        phone: top.phone,
        balance: top.balance,
        entries: ledger.entries.slice(0, 3),
        preview: ledger.entries.slice(0, 6).reverse(),
      };
    }
  }

  return {
    shopName: shop.shopName,
    totalBaaki: dash.totalBaaki,
    customers: dash.customers.length,
    collectedThisMonth: dash.collectedThisMonth,
    months: report.months,
    balance,
    recent: dash.recent.slice(0, 5),
    featured,
    reminderText: buildReminderMessage(shop.reminderMessage, {
      shop: shop.shopName,
      customer: top?.name ?? "Customer",
      amount: top?.balance ?? 0,
    }),
  };
}
