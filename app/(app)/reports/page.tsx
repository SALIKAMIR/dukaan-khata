import Link from "next/link";
import { FileDown } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getReportData } from "@/lib/data";
import { formatMoney, formatPhone, monthLabelFull } from "@/lib/format";
import BarChart from "@/components/charts/BarChart";
import CountUp from "@/components/motion/CountUp";
import EmptyState from "@/components/EmptyState";

export const metadata = { title: "Reports · Dukaan Khata" };

export default async function ReportsPage() {
  const shop = await requireShop();
  const { months, topCustomers } = await getReportData(shop.id);

  const current = months[months.length - 1];

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Hisab</div>
          <h1 className="display mt-2 text-[28px] leading-none text-ink">Reports</h1>
        </div>
        <div className="hidden text-right sm:block">
          <div className="eyebrow">Period</div>
          <div className="mt-1.5 text-xs text-muted">Last 6 months</div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">
            Given in {monthLabelFull(current.key)}
          </div>
          <div className="display mt-2.5 text-[22px] leading-none text-ink sm:text-[30px]">
            <CountUp value={current.given} money />
          </div>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">
            Received in {monthLabelFull(current.key)}
          </div>
          <div className="display mt-2.5 text-[22px] leading-none text-accent sm:text-[30px]">
            <CountUp value={current.received} money delay={80} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
        <div className="card p-5 sm:p-6 lg:col-span-2">
          <h2 className="eyebrow text-ink">Last six months</h2>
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

        <div className="space-y-4">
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

          <div className="card p-5">
            <h2 className="eyebrow text-ink">Export</h2>
            <div className="mt-4 flex flex-col gap-2">
              <a href="/api/export/customers" download className="btn-secondary w-full">
                <FileDown className="h-4 w-4" />
                Customers CSV
              </a>
              <a href="/api/export/ledger" download className="btn-secondary w-full">
                <FileDown className="h-4 w-4" />
                Ledger CSV
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
