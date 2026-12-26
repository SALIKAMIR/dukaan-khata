import Link from "next/link";
import { FileDown } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getReportData } from "@/lib/data";
import {
  formatMoney,
  formatPhone,
  initials,
  monthLabel,
  monthLabelFull,
} from "@/lib/format";

export const metadata = { title: "Reports · Dukaan Khata" };

export default async function ReportsPage() {
  const shop = await requireShop();
  const { months, topCustomers } = await getReportData(shop.id);

  const current = months[months.length - 1];
  const max = Math.max(...months.map((m) => Math.max(m.given, m.received)), 1);

  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-ink">Reports</h1>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">Given in {monthLabelFull(current.key)}</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-ink sm:text-2xl">
            {formatMoney(current.given)}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">
            Received in {monthLabelFull(current.key)}
          </div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-accent sm:text-2xl">
            {formatMoney(current.received)}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Last 6 months</h2>
            <div className="flex items-center gap-4 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
                Given
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-accent/30" />
                Received
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-end gap-2 sm:gap-4">
            {months.map((m) => {
              const givenH = m.given > 0 ? Math.max((m.given / max) * 100, 2) : 0;
              const receivedH =
                m.received > 0 ? Math.max((m.received / max) * 100, 2) : 0;
              return (
                <div key={m.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <div className="flex h-40 w-full items-end justify-center gap-1.5 sm:gap-2.5">
                    <div
                      className="w-3.5 rounded-t-sm bg-accent sm:w-5"
                      style={{ height: `${givenH}%` }}
                      title={`Given ${formatMoney(m.given)}`}
                    />
                    <div
                      className="w-3.5 rounded-t-sm bg-accent/30 sm:w-5"
                      style={{ height: `${receivedH}%` }}
                      title={`Received ${formatMoney(m.received)}`}
                    />
                  </div>
                  <div className="text-[11px] text-muted sm:text-xs">{monthLabel(m.key)}</div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 overflow-hidden rounded-lg border border-line">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-paper text-left text-xs text-muted">
                  <th className="px-3 py-2 font-medium">Month</th>
                  <th className="px-3 py-2 text-right font-medium">Given</th>
                  <th className="px-3 py-2 text-right font-medium">Received</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {months.map((m) => (
                  <tr key={m.key}>
                    <td className="px-3 py-2 text-ink-soft">{monthLabelFull(m.key)}</td>
                    <td className="px-3 py-2 text-right tabular-nums text-ink">
                      {formatMoney(m.given)}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums text-ink">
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
            <div className="border-b border-line px-4 py-3.5">
              <h2 className="text-sm font-semibold text-ink">Top customers by baaki</h2>
            </div>
            {topCustomers.length === 0 ? (
              <div className="px-4 py-10 text-center text-sm text-ink-soft">
                No pending udhaar.
              </div>
            ) : (
              <div className="divide-y divide-line">
                {topCustomers.map((c, i) => (
                  <Link
                    key={c.id}
                    href={`/customers/${c.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-paper/70"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                      {i + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink">{c.name}</div>
                      <div className="text-xs text-muted">{formatPhone(c.phone)}</div>
                    </div>
                    <div className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                      {formatMoney(c.balance)}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-semibold text-ink">Export</h2>
            <div className="mt-3 flex flex-col gap-2">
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
