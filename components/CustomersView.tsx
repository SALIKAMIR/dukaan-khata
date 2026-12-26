"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Plus, Search, UserPlus } from "lucide-react";
import type { CustomerBalance } from "@/lib/data";
import { formatMoney, formatPhone, initials } from "@/lib/format";
import Modal from "@/components/Modal";
import CustomerForm from "@/components/CustomerForm";
import AddEntryForm from "@/components/AddEntryForm";

type ModalState =
  | { kind: "add" }
  | { kind: "quick"; customer: CustomerBalance }
  | null;

export default function CustomersView({
  customers,
  today,
}: {
  customers: CustomerBalance[];
  today: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<ModalState>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    const digits = q.replace(/\D/g, "");
    return customers.filter((c) => {
      if (c.name.toLowerCase().includes(q)) return true;
      if (digits && c.phone.includes(digits)) return true;
      return false;
    });
  }, [customers, query]);

  function closeModal() {
    setModal(null);
  }

  const hasCustomers = customers.length > 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight text-ink">Customers</h1>
        {hasCustomers ? (
          <button type="button" onClick={() => setModal({ kind: "add" })} className="btn-primary btn-sm">
            <UserPlus className="h-4 w-4" />
            Add customer
          </button>
        ) : null}
      </div>

      {!hasCustomers ? (
        <div className="card mt-5 flex flex-col items-center px-6 py-14 text-center">
          <div className="text-sm text-ink-soft">No customers yet.</div>
          <button
            type="button"
            onClick={() => setModal({ kind: "add" })}
            className="btn-primary mt-4"
          >
            <UserPlus className="h-4 w-4" />
            Add customer
          </button>
        </div>
      ) : (
        <>
          <div className="relative mt-4">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or number"
              aria-label="Search customers"
              className="field pl-9"
            />
          </div>

          <div className="mt-4 flex items-center justify-between px-1 text-xs text-muted">
            <span>
              {filtered.length} {filtered.length === 1 ? "customer" : "customers"}
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="card mt-2 px-6 py-12 text-center text-sm text-ink-soft">
              No customer found.
            </div>
          ) : (
            <div className="card mt-2 divide-y divide-line overflow-hidden">
              {filtered.map((c) => {
                const overdue =
                  c.balance > 0 && c.reminderDate !== null && c.reminderDate < today;
                return (
                  <div key={c.id} className="flex items-center gap-2 pr-2">
                    <Link
                      href={`/customers/${c.id}`}
                      className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 transition-colors hover:bg-paper/70"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                        {initials(c.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[15px] font-medium text-ink">
                            {c.name}
                          </span>
                          {overdue ? (
                            <span className="shrink-0 rounded bg-danger-soft px-1.5 py-0.5 text-[11px] font-medium text-danger">
                              Overdue
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-0.5 text-[13px] text-muted">
                          {formatPhone(c.phone)}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div
                          className={`text-[15px] font-semibold tabular-nums ${
                            c.balance > 0 ? "text-ink" : "text-muted"
                          }`}
                        >
                          {c.balance > 0 ? formatMoney(c.balance) : "Settled"}
                        </div>
                        {c.lastEntryDate ? (
                          <div className="mt-0.5 text-xs text-muted">
                            Last {c.lastEntryDate.slice(8, 10)}/{c.lastEntryDate.slice(5, 7)}
                          </div>
                        ) : null}
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setModal({ kind: "quick", customer: c })}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-accent-soft hover:text-accent"
                      aria-label={`Add entry for ${c.name}`}
                      title="Add entry"
                    >
                      <Plus className="h-[18px] w-[18px]" />
                    </button>
                    <ChevronRight className="hidden h-4 w-4 shrink-0 text-muted sm:block" />
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {modal?.kind === "add" ? (
        <Modal title="Add customer" onClose={closeModal}>
          <CustomerForm
            onDone={() => {
              closeModal();
              router.refresh();
            }}
          />
        </Modal>
      ) : null}

      {modal?.kind === "quick" ? (
        <Modal title="Add entry" onClose={closeModal}>
          <div className="mb-4 -mt-2 text-sm text-muted">{modal.customer.name}</div>
          <AddEntryForm
            customerId={modal.customer.id}
            today={today}
            onSaved={() => {
              closeModal();
              router.refresh();
            }}
          />
        </Modal>
      ) : null}
    </div>
  );
}
