import Link from "next/link";
import { ArrowUpRight, UserPlus } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getBalanceSeries, getDashboardData } from "@/lib/data";
import {
  formatDate,
  formatDateShort,
  formatMoney,
  formatPhone,
  initials,
  todayStr,
} from "@/lib/format";
import CountUp from "@/components/motion/CountUp";
import BalanceStrip from "@/components/charts/BalanceStrip";

export const metadata = { title: "Dashboard · Dukaan Khata" };

export default async function DashboardPage() {
  const shop = await requireShop();
  const [data, balance] = await Promise.all([
    getDashboardData(shop.id),
    getBalanceSeries(shop.id),
  ]);
  const {
    customers,
    totalBaaki,
    customersWithBaaki,
    collectedToday,
    collectedThisMonth,
    recent,
    overdue,
  } = data;

  const topCustomers = customers
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 6);

  const hasCustomers = customers.length > 0;

  const stats: { label: string; value: number; money?: boolean; accent?: boolean }[] = [
    { label: "Total baaki", value: totalBaaki, money: true, accent: true },
    { label: "Collected today", value: collectedToday, money: true },
    { label: "Collected this month", value: collectedThisMonth, money: true },
    { label: "Customers with baaki", value: customersWithBaaki },
  ];

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Overview</div>
          <h1 className="display mt-2 text-[28px] leading-none text-ink">Dashboard</h1>
        </div>
        <div className="hidden text-right sm:block">
          <div className="eyebrow">As on</div>
          <div className="num mt-1.5 text-xs text-muted">{formatDate(todayStr())}</div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className="card p-4 sm:p-5">
            <div className="eyebrow text-[10px] sm:text-[11px]">{s.label}</div>
            <div
              className={`display mt-2.5 text-[22px] leading-none sm:text-[30px] ${
                s.accent ? "text-accent" : "text-ink"
              }`}
            >
              <CountUp value={s.value} money={s.money} delay={i * 70} />
            </div>
          </div>
        ))}
      </div>

      {!hasCustomers ? (
        <div className="card mt-5 flex flex-col items-center px-6 py-16 text-center">
          <div className="display text-xl text-ink">No customers yet.</div>
          <Link href="/customers" className="btn-primary mt-5">
            <UserPlus className="h-4 w-4" />
            Add customer
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
            <div className="card p-5 sm:p-6 lg:col-span-2">
              <div className="flex items-baseline justify-between gap-4">
                <div className="eyebrow">Baaki over time</div>
                <div className="text-xs text-muted">
                  Last 6 months · now{" "}
                  <span className="num font-medium text-ink">{formatMoney(totalBaaki)}</span>
                </div>
              </div>
              <BalanceStrip points={balance} />
            </div>

            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="eyebrow text-ink">Overdue</h2>
                {overdue.length > 0 ? (
                  <span className="num rounded-md bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
                    {overdue.length}
                  </span>
                ) : null}
              </div>
              {overdue.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-ink-soft">
                  No overdue customers.
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {overdue.slice(0, 5).map((c, i) => (
                    <Link
                      key={c.id}
                      href={`/customers/${c.id}`}
                      className="row-enter press flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
                      style={{ "--row-delay": `${120 + i * 50}ms` } as React.CSSProperties}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger-soft text-[11px] font-semibold text-danger">
                        {initials(c.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-ink">{c.name}</div>
                        <div className="num text-xs text-danger">
                          {c.daysPastDue} {c.daysPastDue === 1 ? "day" : "days"} late
                        </div>
                      </div>
                      <div className="num shrink-0 text-sm font-semibold text-ink">
                        {formatMoney(c.balance)}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="eyebrow text-ink">Customers with baaki</h2>
                <Link href="/customers" className="link text-xs font-medium text-accent">
                  View all
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {topCustomers.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-ink-soft">
                  No pending udhaar.
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {topCustomers.map((c, i) => (
                    <Link
                      key={c.id}
                      href={`/customers/${c.id}`}
                      className="row-enter press flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
                      style={{ "--row-delay": `${180 + i * 45}ms` } as React.CSSProperties}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                        {initials(c.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-ink">{c.name}</div>
                        <div className="num text-xs text-muted">{formatPhone(c.phone)}</div>
                      </div>
                      <div className="num shrink-0 text-sm font-semibold text-ink">
                        {formatMoney(c.balance)}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="card overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <h2 className="eyebrow text-ink">Recent activity</h2>
              </div>
              {recent.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-ink-soft">
                  No entries yet.
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {recent.map((e, i) => {
                    const isUdhaar = e.type === "UDHAAR";
                    return (
                      <Link
                        key={e.id}
                        href={`/customers/${e.customerId}`}
                        className="row-enter press flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
                        style={{ "--row-delay": `${240 + i * 45}ms` } as React.CSSProperties}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-ink">
                            {e.customerName}
                          </div>
                          <div className="text-xs text-muted">
                            {isUdhaar ? "Udhaar" : "Payment"} · {formatDateShort(e.date)}
                            {e.note ? ` · ${e.note}` : ""}
                          </div>
                        </div>
                        <div
                          className={`num shrink-0 text-sm font-semibold ${
                            isUdhaar ? "text-ink" : "text-accent"
                          }`}
                        >
                          {isUdhaar ? "+" : "−"}
                          {formatMoney(e.amount)}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
