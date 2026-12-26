import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getLedger } from "@/lib/data";
import {
  formatDate,
  formatMoney,
  formatPhone,
  initials,
  todayStr,
} from "@/lib/format";
import { deleteEntryAction } from "@/lib/actions/entries";
import AddEntryForm from "@/components/AddEntryForm";
import ConfirmForm from "@/components/ConfirmForm";
import CustomerHeaderActions from "@/components/CustomerHeaderActions";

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
      <Link
        href="/customers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Customers
      </Link>

      <div className="card mt-4 p-5">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
            {initials(customer.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-ink">{customer.name}</h1>
              {overdue ? (
                <span className="rounded bg-danger-soft px-2 py-0.5 text-xs font-medium text-danger">
                  Overdue by {daysPastDue} {daysPastDue === 1 ? "day" : "days"}
                </span>
              ) : null}
            </div>
            <div className="mt-0.5 text-sm text-muted">{formatPhone(customer.phone)}</div>
            {customer.address ? (
              <div className="mt-1 text-sm text-ink-soft">{customer.address}</div>
            ) : null}
            {customer.note ? (
              <div className="mt-1 text-sm text-ink-soft">{customer.note}</div>
            ) : null}
            {customer.reminderDate && !overdue && customer.balance > 0 ? (
              <div className="mt-1 text-sm text-muted">
                Reminder on {formatDate(customer.reminderDate)}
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

      <div className="mt-4 grid grid-cols-3 gap-3">
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">Total baaki</div>
          <div
            className={`mt-1 text-lg font-semibold tabular-nums sm:text-xl ${
              customer.balance > 0 ? "text-accent" : "text-ink"
            }`}
          >
            {formatMoney(customer.balance)}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">Total udhaar</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-ink sm:text-xl">
            {formatMoney(customer.totalUdhaar)}
          </div>
        </div>
        <div className="card p-4">
          <div className="text-xs font-medium text-muted">Total payment</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-ink sm:text-xl">
            {formatMoney(customer.totalPaid)}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr]">
        <div className="card h-fit p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink">Add entry</h2>
          <AddEntryForm customerId={customer.id} today={today} />
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3.5">
            <h2 className="text-sm font-semibold text-ink">Ledger</h2>
            <span className="text-xs text-muted">
              {entries.length} {entries.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {entries.length === 0 ? (
            <div className="px-4 py-12 text-center text-sm text-ink-soft">
              No entries yet.
            </div>
          ) : (
            <div className="divide-y divide-line">
              {entries.map((e) => {
                const isUdhaar = e.type === "UDHAAR";
                return (
                  <div key={e.id} className="flex items-start gap-2 px-4 py-3.5">
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-ink">
                        {isUdhaar ? "Udhaar" : "Payment"}
                      </div>
                      {e.note ? (
                        <div className="mt-0.5 text-sm break-words text-ink-soft">{e.note}</div>
                      ) : null}
                      <div className="mt-1 text-xs text-muted">
                        {formatDate(e.date)} · Baaki {formatMoney(e.runningBalance)}
                      </div>
                    </div>
                    <div
                      className={`shrink-0 pt-0.5 text-[15px] font-semibold tabular-nums ${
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
                        className="-mr-2 flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-danger-soft hover:text-danger"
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
  );
}
