import { db } from "@/lib/db";
import { lastNMonthKeys, monthKey, todayStr } from "@/lib/format";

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

export type DashboardData = {
  customers: CustomerBalance[];
  totalBaaki: number;
  customersWithBaaki: number;
  collectedToday: number;
  collectedThisMonth: number;
  recent: RecentEntry[];
  overdue: OverdueCustomer[];
};

export async function getDashboardData(shopId: string): Promise<DashboardData> {
  const today = todayStr();
  const monthStart = monthKey(today) + "-01";

  const [customers, recent, todayAgg, monthAgg] = await Promise.all([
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
  ]);

  const withBaaki = customers.filter((c) => c.balance > 0);
  const totalBaaki = withBaaki.reduce((sum, c) => sum + c.balance, 0);

  return {
    customers,
    totalBaaki,
    customersWithBaaki: withBaaki.length,
    collectedToday: todayAgg._sum.amount ?? 0,
    collectedThisMonth: monthAgg._sum.amount ?? 0,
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
