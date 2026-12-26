import Link from "next/link";
import { ArrowUpRight, UserPlus } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getDashboardData } from "@/lib/data";
import { formatDateShort, formatMoney, formatPhone, initials } from "@/lib/format";

export const metadata = { title: "Dashboard · Dukaan Khata" };

export default async function DashboardPage() {
  const shop = await requireShop();
  const data = await getDashboardData(shop.id);
  const { customers, totalBaaki, customersWithBaaki, collectedToday, collectedThisMonth, recent, overdue } = data;

  const topCustomers = customers
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 6);

  const hasCustomers = customers.length > 0;

  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-ink">Dashboard</h1>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">Total baaki</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-accent sm:text-2xl">
            {formatMoney(totalBaaki)}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">Collected today</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-ink sm:text-2xl">
            {formatMoney(collectedToday)}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">Collected this month</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-ink sm:text-2xl">
            {formatMoney(collectedThisMonth)}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">Customers with baaki</div>
          <div className="mt-1 text-xl font-semibold tabular-nums text-ink sm:text-2xl">
            {customersWithBaaki}
          </div>
        </div>
      </div>

      {!hasCustomers ? (
        <div className="card mt-4 flex flex-col items-center px-6 py-14 text-center">
          <div className="text-sm text-ink-soft">No customers yet.</div>
          <Link href="/customers" className="btn-primary mt-4">
            <UserPlus className="h-4 w-4" />
            Add customer
          </Link>
        </div>
      ) : (
        <>
          {overdue.length > 0 ? (
            <div className="card mt-4 overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
                <h2 className="text-sm font-semibold text-ink">
                  Overdue
                  <span className="ml-2 rounded bg-danger-soft px-1.5 py-0.5 text-xs font-medium text-danger">
                    {overdue.length}
                  </span>
                </h2>
              </div>
              <div className="divide-y divide-line">
                {overdue.map((c) => (
                  <Link
                    key={c.id}
                    href={`/customers/${c.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-paper/70"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger-soft text-xs font-semibold text-danger">
                      {initials(c.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink">{c.name}</div>
                      <div className="text-xs text-danger">
                        {c.daysPastDue} {c.daysPastDue === 1 ? "day" : "days"} past reminder date
                      </div>
                    </div>
                    <div className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                      {formatMoney(c.balance)}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
                <h2 className="text-sm font-semibold text-ink">Customers with baaki</h2>
                <Link
                  href="/customers"
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  View all
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {topCustomers.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-ink-soft">
                  No pending udhaar.
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {topCustomers.map((c) => (
                    <Link
                      key={c.id}
                      href={`/customers/${c.id}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-paper/70"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                        {initials(c.name)}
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

            <div className="card overflow-hidden">
              <div className="border-b border-line px-4 py-3.5">
                <h2 className="text-sm font-semibold text-ink">Recent activity</h2>
              </div>
              {recent.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-ink-soft">
                  No entries yet.
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {recent.map((e) => {
                    const isUdhaar = e.type === "UDHAAR";
                    return (
                      <Link
                        key={e.id}
                        href={`/customers/${e.customerId}`}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-paper/70"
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
                          className={`shrink-0 text-sm font-semibold tabular-nums ${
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
