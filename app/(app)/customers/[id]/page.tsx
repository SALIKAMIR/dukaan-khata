import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getLedger } from "@/lib/data";
import { getCustomerPurchases } from "@/lib/sales";
import { billNoText, paymentLabel } from "@/lib/sales";
import { formatDate, formatDateShort, formatMoney, formatPhone, initials, todayStr } from "@/lib/format";
import { deleteEntryAction } from "@/lib/actions/entries";
import AddEntryForm from "@/components/AddEntryForm";
import ConfirmForm from "@/components/ConfirmForm";
import CustomerHeaderActions from "@/components/CustomerHeaderActions";
import CountUp from "@/components/motion/CountUp";
import EmptyState from "@/components/EmptyState";

export const metadata = { title: "Customer · Dukaan Khata" };

export default async function CustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const shop = await requireShop();
  const data = await getLedger(shop.id, id);
  if (!data) notFound();

  const { customer, entries } = data;
  const { purchases, totalBought, lastPurchase } = await getCustomerPurchases(shop.id, customer.id);
  const today = todayStr();
  const overdue =
    customer.balance > 0 && customer.reminderDate !== null && customer.reminderDate < today;
  const daysPastDue = overdue
    ? Math.round(
        (new Date(today + "T00:00:00").getTime() -
          new Date(customer.reminderDate! + "T00:00:00").getTime()) /
          86400000,
      )
    : 0;

  return (
    <div>
      <Link href="/customers" className="link text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        Customers
      </Link>

      <div className="card mt-4 p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
            {initials(customer.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h1 className="display text-2xl leading-tight text-ink">{customer.name}</h1>
              {overdue ? (
                <span className="num rounded-md bg-danger-soft px-2 py-0.5 text-xs font-medium text-danger">
                  Overdue by {daysPastDue} {daysPastDue === 1 ? "day" : "days"}
                </span>
              ) : null}
            </div>
            <div className="num mt-1 text-sm text-muted">{formatPhone(customer.phone)}</div>
            {customer.address ? (
              <div className="mt-1.5 text-sm text-ink-soft">{customer.address}</div>
            ) : null}
            {customer.note ? (
              <div className="mt-1 text-sm text-ink-soft">{customer.note}</div>
            ) : null}
            {customer.reminderDate && !overdue && customer.balance > 0 ? (
              <div className="num mt-1.5 text-sm text-muted">
                Next reminder on {formatDate(customer.reminderDate)}
              </div>
            ) : null}
          </div>
        </div>

        <CustomerHeaderActions
          customer={{
            id: customer.id,
            name: customer.name,
            phone: customer.phone,
            address: customer.address,
            note: customer.note,
            reminderDate: customer.reminderDate,
          }}
          balance={customer.balance}
          shopName={shop.shopName}
          reminderMessage={shop.reminderMessage}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Total baaki</div>
          <div
            className={`display mt-2.5 text-lg leading-none sm:text-2xl ${
              customer.balance > 0 ? "text-accent" : "text-ink"
            }`}
          >
            <CountUp value={customer.balance} money />
          </div>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Total udhaar</div>
          <div className="display mt-2.5 text-lg leading-none text-ink sm:text-2xl">
            <CountUp value={customer.totalUdhaar} money delay={70} />
          </div>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Total payment</div>
          <div className="display mt-2.5 text-lg leading-none text-ink sm:text-2xl">
            <CountUp value={customer.totalPaid} money delay={140} />
          </div>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Total bought</div>
          <div className="display mt-2.5 text-lg leading-none text-ink sm:text-2xl">
            <CountUp value={totalBought} money delay={210} />
          </div>
        </div>
        <div className="card p-4 sm:p-5">
          <div className="eyebrow text-[10px] sm:text-[11px]">Last purchase</div>
          <div className={`display mt-2.5 text-lg leading-none sm:text-2xl ${lastPurchase ? "text-ink" : "text-muted"}`}>
            {lastPurchase ? formatDateShort(lastPurchase) : "None"}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr] lg:items-start">
        <div id="add-entry" className="card scroll-mt-4 p-5 sm:p-6">
          <h2 className="eyebrow mb-5 text-ink">Add entry</h2>
          <AddEntryForm customerId={customer.id} today={today} />
        </div>

        <div className="space-y-4">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="eyebrow text-ink">Purchases</h2>
            <span className="num text-xs text-muted">
              {purchases.length} {purchases.length === 1 ? "bill" : "bills"}
            </span>
          </div>
          {purchases.length === 0 ? (
            <div className="px-5 py-6 text-sm text-ink-soft">No purchases yet.</div>
          ) : (
            <div className="divide-y divide-line">
              {purchases.map((p) => (
                <Link
                  key={p.id}
                  href={`/sales/${p.id}`}
                  className={`row-rule flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-paper/50 ${
                    p.status === "RETURNED" ? "opacity-70" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="num text-sm font-semibold text-ink">
                        #{billNoText(p.billNo)}
                      </span>
                      {p.status === "RETURNED" ? (
                        <span className="rounded-md bg-paper px-1.5 py-0.5 text-[11px] font-medium text-muted">
                          Returned
                        </span>
                      ) : (
                        <span
                          className={`rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                            p.paymentMode === "UDHAAR"
                              ? "bg-accent-soft text-accent"
                              : "bg-paper text-ink-soft"
                          }`}
                        >
                          {paymentLabel(p.paymentMode)}
                        </span>
                      )}
                      <span className="num text-xs text-muted">{formatDateShort(p.date)}</span>
                    </div>
                    <div className="mt-0.5 truncate text-xs text-muted">{p.summary}</div>
                  </div>
                  <div className="num shrink-0 text-right text-sm font-semibold text-ink">
                    {formatMoney(p.total)}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="eyebrow text-ink">Ledger</h2>
            <span className="num text-xs text-muted">
              {entries.length} {entries.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {entries.length === 0 ? (
            <EmptyState art="page" title="No entries yet.">
              <a href="#add-entry" className="btn-secondary btn-sm">
                Add entry
              </a>
            </EmptyState>
          ) : (
            <div className="divide-y divide-line">
              {entries.map((e, i) => {
                const isUdhaar = e.type === "UDHAAR";
                return (
                  <div
                    key={e.id}
                    className="row-enter row-rule group flex items-start gap-2 px-5 py-4 transition-colors hover:bg-paper/50"
                    style={{ "--row-delay": `${Math.min(i, 8) * 35}ms` } as React.CSSProperties}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-ink">
                        {isUdhaar ? "Udhaar" : "Payment"}
                      </div>
                      {e.note ? (
                        <div className="mt-0.5 text-sm break-words text-ink-soft">{e.note}</div>
                      ) : null}
                      <div className="num mt-1.5 text-xs text-muted">
                        {formatDate(e.date)} · Baaki {formatMoney(e.runningBalance)}
                      </div>
                    </div>
                    <div
                      className={`num shrink-0 pt-0.5 text-[15px] font-semibold ${
                        isUdhaar ? "text-ink" : "text-accent"
                      }`}
                    >
                      {isUdhaar ? "+" : "−"}
                      {formatMoney(e.amount)}
                    </div>
                    <ConfirmForm
                      action={deleteEntryAction.bind(null, e.id)}
                      message="Delete this entry?"
                    >
                      <button
                        type="submit"
                        className="-mr-2 flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-[color,background-color,opacity] duration-200 hover:bg-danger-soft hover:text-danger focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                        aria-label="Delete entry"
                        title="Delete entry"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </ConfirmForm>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </div>
      </div>
    </div>
  );
}
