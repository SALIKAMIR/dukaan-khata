import Link from "next/link";
import { ArrowUpRight, UserPlus } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getBalanceSeries, getDashboardData } from "@/lib/data";
import { getProducts } from "@/lib/products";
import { billNoText, getRecentSales, paymentLabel } from "@/lib/sales";
import { isLowStock } from "@/lib/stock";
import {
  formatDate,
  formatDateShort,
  formatMoney,
  formatPhone,
  initials,
  todayStr,
} from "@/lib/format";
import { formatQty } from "@/lib/stock";
import CountUp from "@/components/motion/CountUp";
import BalanceStrip from "@/components/charts/BalanceStrip";
import BrandMark from "@/components/BrandMark";
import EmptyState from "@/components/EmptyState";

export const metadata = { title: "Dashboard · Dukaan Khata" };

export default async function DashboardPage() {
  const shop = await requireShop();
  const [data, balance, products, recentSales] = await Promise.all([
    getDashboardData(shop.id),
    getBalanceSeries(shop.id),
    getProducts(shop.id),
    getRecentSales(shop.id, 5),
  ]);
  const {
    customers,
    totalBaaki,
    customersWithBaaki,
    collectedToday,
    collectedThisMonth,
    todaySalesTotal,
    todaySalesCount,
    topItems,
    recent,
    overdue,
  } = data;

  const topCustomers = customers
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 6);

  const lowStock = products
    .filter((p) => !p.archived && isLowStock(p, shop.lowStockLimit))
    .sort((a, b) => a.stockMilli - b.stockMilli);

  const hasCustomers = customers.length > 0;

  const stats: {
    label: string;
    value: number;
    money?: boolean;
    accent?: boolean;
    sub?: string;
  }[] = [
    {
      label: "Today's sales",
      value: todaySalesTotal,
      money: true,
      sub: `${todaySalesCount} ${todaySalesCount === 1 ? "bill" : "bills"}`,
    },
    { label: "Total baaki", value: totalBaaki, money: true, accent: true },
    { label: "Collected today", value: collectedToday, money: true },
    { label: "Collected this month", value: collectedThisMonth, money: true },
  ];

  return (
    <div>
      {/* Ruled khata header with the shop name */}
      <header className="ruled-paper -mx-4 -mt-6 mb-6 border-b border-line px-4 pt-6 pb-5 sm:px-5 md:-mx-10 md:-mt-10 md:px-10 md:pt-8">
        <div className="flex items-end justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <BrandMark
              size={46}
              label={initials(shop.shopName)}
              className="hidden shrink-0 md:block"
            />
            <div className="min-w-0">
              <div className="eyebrow">Dukaan Khata · Overview</div>
              <h1
                className="ink-reveal display mt-2 truncate text-[28px] leading-[1.05] text-ink sm:text-[34px]"
                title={shop.shopName}
              >
                {shop.shopName}
              </h1>
            </div>
          </div>
          <div className="hidden shrink-0 text-right sm:block">
            <div className="eyebrow">As on</div>
            <div className="num mt-1.5 text-xs text-muted">{formatDate(todayStr())}</div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
            {s.sub ? <div className="num mt-2 text-xs text-muted">{s.sub}</div> : null}
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="eyebrow text-ink">Top items</h2>
            <span className="text-xs text-muted">Last 30 days</span>
          </div>
          {topItems.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-ink-soft">
              No sales in the last 30 days.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {topItems.map((item, i) => (
                <div key={item.key} className="flex items-center gap-3 px-5 py-3">
                  <span className="num w-4 shrink-0 text-xs text-muted">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-ink">{item.name}</div>
                    <div className="num text-xs text-muted">
                      {formatQty(item.qtyMilli, item.unit)} sold
                    </div>
                  </div>
                  <div className="num shrink-0 text-sm font-semibold text-ink">
                    {formatMoney(item.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="eyebrow text-ink">Low stock</h2>
            {lowStock.length > 0 ? (
              <span className="num rounded-md bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
                {lowStock.length}
              </span>
            ) : null}
          </div>
          {lowStock.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-ink-soft">
              Stock levels fine.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {lowStock.slice(0, 5).map((p) => (
                <Link
                  key={p.id}
                  href="/products"
                  className="row-rule flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-ink">{p.name}</div>
                    <div className="text-xs text-muted">{p.category ?? "Uncategorised"}</div>
                  </div>
                  <div className="num shrink-0 text-sm font-semibold text-danger">
                    {formatQty(p.stockMilli, p.unit)}
                  </div>
                </Link>
              ))}
              {lowStock.length > 5 ? (
                <div className="px-5 py-3 text-xs text-muted">
                  <Link href="/products" className="link font-medium text-accent">
                    +{lowStock.length - 5} more
                  </Link>
                </div>
              ) : null}
            </div>
          )}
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
                  className="row-enter row-rule press flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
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

      {!hasCustomers ? (
        <div className="card mt-4">
          <EmptyState art="khata" title="No customers yet.">
            <Link href="/customers" className="btn-primary">
              <UserPlus className="h-4 w-4" />
              Add customer
            </Link>
          </EmptyState>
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
                <h2 className="eyebrow text-ink">Customers with baaki</h2>
                <Link href="/customers" className="link text-xs font-medium text-accent">
                  View all
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {topCustomers.length === 0 ? (
                <EmptyState art="check" title="No pending udhaar." />
              ) : (
                <div className="divide-y divide-line">
                  {topCustomers.map((c, i) => (
                    <Link
                      key={c.id}
                      href={`/customers/${c.id}`}
                      className="row-enter row-rule press flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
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
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="eyebrow text-ink">Recent bills</h2>
                <Link href="/sales" className="link text-xs font-medium text-accent">
                  View all
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {recentSales.length === 0 ? (
                <EmptyState art="receipt" title="No sales yet.">
                  <Link href="/sales/new" className="btn-primary btn-sm">
                    New sale
                  </Link>
                </EmptyState>
              ) : (
                <div className="divide-y divide-line">
                  {recentSales.map((s, i) => (
                    <Link
                      key={s.id}
                      href={`/sales/${s.id}`}
                      className="row-enter row-rule press flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
                      style={{ "--row-delay": `${240 + i * 45}ms` } as React.CSSProperties}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="num text-sm font-semibold text-ink">
                            #{billNoText(s.billNo)}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                              s.paymentMode === "UDHAAR"
                                ? "bg-accent-soft text-accent"
                                : "bg-paper text-ink-soft"
                            }`}
                          >
                            {paymentLabel(s.paymentMode)}
                          </span>
                          <span className="num text-xs text-muted">
                            {formatDateShort(s.date)}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-muted">
                          {s.customerName ?? "Walk-in"} · {s.summary}
                        </div>
                      </div>
                      <div className="num shrink-0 text-sm font-semibold text-ink">
                        {formatMoney(s.total)}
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
                <EmptyState art="page" title="No entries yet." />
              ) : (
                <div className="divide-y divide-line">
                  {recent.map((e, i) => {
                    const isUdhaar = e.type === "UDHAAR";
                    return (
                      <Link
                        key={e.id}
                        href={`/customers/${e.customerId}`}
                        className="row-enter row-rule press flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
                        style={{ "--row-delay": `${290 + i * 45}ms` } as React.CSSProperties}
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
