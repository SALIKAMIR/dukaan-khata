import Link from "next/link";
import { FileDown } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getReportData } from "@/lib/data";
import { formatDate, formatMoney, formatPhone, monthLabelFull } from "@/lib/format";
import { formatQty } from "@/lib/stock";
import {
  getShopReport,
  isReportRange,
  rangeLabel,
  REPORT_RANGES,
  type ReportRangeKey,
} from "@/lib/reports";
import BarChart from "@/components/charts/BarChart";
import CountUp from "@/components/motion/CountUp";
import EmptyState from "@/components/EmptyState";

export const metadata = { title: "Reports · Dukaan Khata" };

const PRESET_HINTS: Record<ReportRangeKey, string> = {
  this_month: "This month",
  last_month: "Last month",
  last_6_months: "Last 6 months",
};

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const shop = await requireShop();
  const sp = await searchParams;
  const range: ReportRangeKey =
    sp.range && isReportRange(sp.range) ? sp.range : "this_month";

  const [report, khata] = await Promise.all([
    getShopReport(shop.id, range),
    getReportData(shop.id),
  ]);
  const { months, topCustomers } = khata;
  const current = months[months.length - 1];
  const modeMax = Math.max(...report.modes.map((m) => m.amount), 1);

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Hisab</div>
          <h1 className="display mt-2 text-[28px] leading-none text-ink">Reports</h1>
        </div>
        <div className="hidden text-right sm:block">
          <div className="eyebrow">Period</div>
          <div className="mt-1.5 text-xs text-muted">{rangeLabel(range)}</div>
        </div>
      </div>

      {/* Range presets */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg bg-paper p-1">
          {REPORT_RANGES.map((key) => {
            const active = key === range;
            return (
              <a
                key={key}
                href={`/reports?range=${key}`}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "border border-line bg-card text-ink shadow-[0_1px_1px_rgba(29,35,32,0.04)]"
                    : "border border-transparent text-muted hover:text-ink"
                }`}
              >
                {PRESET_HINTS[key]}
              </a>
            );
          })}
        </div>
        <span className="num text-xs text-muted">
          {formatDate(report.from)} – {formatDate(report.to)}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Sales</div>
          <div className="display mt-2.5 text-[22px] leading-none text-ink sm:text-[30px]">
            <CountUp value={report.salesTotal} money />
          </div>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Profit</div>
          <div
            className={`display mt-2.5 text-[22px] leading-none sm:text-[30px] ${
              report.profit < 0 ? "text-danger" : "text-accent"
            }`}
          >
            <CountUp value={report.profit} money delay={70} />
          </div>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Bills</div>
          <div className="display mt-2.5 text-[22px] leading-none text-ink sm:text-[30px]">
            <CountUp value={report.bills} delay={140} />
          </div>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Udhaar given</div>
          <div className="display mt-2.5 text-[22px] leading-none text-ink sm:text-[30px]">
            <CountUp value={report.udhaarTotal} money delay={210} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
        <div className="card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="eyebrow text-ink">Top items</h2>
          </div>
          {report.topItems.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-ink-soft">
              No sales in this period.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {report.topItems.map((item, i) => (
                <div key={item.key} className="flex items-center gap-3 px-5 py-3">
                  <span className="num w-4 shrink-0 text-xs text-muted">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-ink">{item.name}</div>
                    <div className="num text-xs text-muted">
                      {formatQty(item.qtyMilli, item.unit)} sold
                    </div>
                  </div>
                  <div className="num shrink-0 text-sm font-semibold text-ink">
                    {formatMoney(item.revenue)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="eyebrow text-ink">Top customers</h2>
          </div>
          {report.topCustomers.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-ink-soft">
              No customer sales in this period.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {report.topCustomers.map((c, i) => (
                <Link
                  key={c.id}
                  href={`/customers/${c.id}`}
                  className="row-rule flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
                >
                  <span className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-ink">{c.name}</div>
                    <div className="num text-xs text-muted">
                      {c.bills} {c.bills === 1 ? "bill" : "bills"}
                      {c.phone ? ` · ${formatPhone(c.phone)}` : ""}
                    </div>
                  </div>
                  <div className="num shrink-0 text-sm font-semibold text-ink">
                    {formatMoney(c.total)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="eyebrow text-ink">Payment mode</h2>
          <div className="mt-4 space-y-4">
            {report.modes.map((m) => (
              <div key={m.mode}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-ink">{m.label}</span>
                  <span className="num text-sm font-semibold text-ink">
                    {formatMoney(m.amount)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.round((m.amount / modeMax) * 100)}%` }}
                    />
                  </div>
                  <span className="num w-14 shrink-0 text-right text-xs text-muted">
                    {m.bills} {m.bills === 1 ? "bill" : "bills"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card mt-4 p-5 sm:p-6">
        <h2 className="eyebrow text-ink">Export</h2>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <a href="/api/export/sales" download className="btn-secondary">
            <FileDown className="h-4 w-4" />
            Sales CSV
          </a>
          <a href="/api/export/products" download className="btn-secondary">
            <FileDown className="h-4 w-4" />
            Products CSV
          </a>
          <a href="/api/export/customers" download className="btn-secondary">
            <FileDown className="h-4 w-4" />
            Customers CSV
          </a>
          <a href="/api/export/ledger" download className="btn-secondary">
            <FileDown className="h-4 w-4" />
            Ledger CSV
          </a>
        </div>
      </div>

      <div className="mt-8">
        <div className="eyebrow">Khata · Last six months</div>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
          <div className="card p-5 sm:p-6 lg:col-span-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="eyebrow text-ink">Given and received</h2>
              <div className="num text-xs text-muted">
                {monthLabelFull(current.key)}: given{" "}
                <span className="font-medium text-ink">{formatMoney(current.given)}</span> ·
                received{" "}
                <span className="font-medium text-accent">{formatMoney(current.received)}</span>
              </div>
            </div>
            <BarChart months={months} />

            <div className="mt-7 overflow-hidden rounded-lg border border-line">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-paper text-left">
                    <th className="eyebrow px-4 py-2.5 text-[10px] font-semibold">Month</th>
                    <th className="eyebrow px-4 py-2.5 text-right text-[10px] font-semibold">
                      Given
                    </th>
                    <th className="eyebrow px-4 py-2.5 text-right text-[10px] font-semibold">
                      Received
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {months.map((m) => (
                    <tr key={m.key} className="transition-colors hover:bg-paper/50">
                      <td className="px-4 py-2.5 text-ink-soft">{monthLabelFull(m.key)}</td>
                      <td className="num px-4 py-2.5 text-right text-ink">
                        {formatMoney(m.given)}
                      </td>
                      <td className="num px-4 py-2.5 text-right text-ink">
                        {formatMoney(m.received)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <h2 className="eyebrow text-ink">Top customers by baaki</h2>
            </div>
            {topCustomers.length === 0 ? (
              <EmptyState art="check" title="No pending udhaar.">
                <Link href="/customers" className="btn-secondary btn-sm">
                  View customers
                </Link>
              </EmptyState>
            ) : (
              <div className="divide-y divide-line">
                {topCustomers.map((c, i) => (
                  <Link
                    key={c.id}
                    href={`/customers/${c.id}`}
                    className="row-enter row-rule press flex items-center gap-3 px-5 py-3 transition-colors hover:bg-paper/70"
                    style={{ "--row-delay": `${120 + i * 50}ms` } as React.CSSProperties}
                  >
                    <div className="num flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                      {i + 1}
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
      </div>
    </div>
  );
}
