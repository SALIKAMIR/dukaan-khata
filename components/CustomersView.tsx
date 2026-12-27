"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Plus, Search, UserPlus } from "lucide-react";
import type { CustomerBalance } from "@/lib/data";
import { formatMoney, formatPhone, initials } from "@/lib/format";
import Drawer from "@/components/Drawer";
import CustomerForm from "@/components/CustomerForm";
import AddEntryForm from "@/components/AddEntryForm";
import EmptyState from "@/components/EmptyState";

type DrawerState =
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
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const seen = useRef<Set<string>>(new Set());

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

  // Rows animate only the first time they appear. Filtering never replays it.
  useEffect(() => {
    for (const c of filtered) seen.current.add(c.id);
  }, [filtered]);

  const hasCustomers = customers.length > 0;

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="eyebrow">Khata</div>
          <h1 className="display mt-2 text-[28px] leading-none text-ink">Customers</h1>
        </div>
        {hasCustomers ? (
          <button
            type="button"
            onClick={() => setDrawer({ kind: "add" })}
            className="btn-primary btn-sm"
          >
            <UserPlus className="h-4 w-4" />
            Add customer
          </button>
        ) : null}
      </div>

      {!hasCustomers ? (
        <div className="card mt-6">
          <EmptyState art="khata" title="No customers yet.">
            <button
              type="button"
              onClick={() => setDrawer({ kind: "add" })}
              className="btn-primary"
            >
              <UserPlus className="h-4 w-4" />
              Add customer
            </button>
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="relative mt-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or number"
              aria-label="Search customers"
              className="field pl-10"
            />
          </div>

          <div className="mt-4 flex items-center justify-between px-1">
            <span className="eyebrow text-[10px]">
              {filtered.length} {filtered.length === 1 ? "customer" : "customers"}
            </span>
            {query.trim() ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="link text-xs font-medium text-accent"
              >
                Clear search
              </button>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="card mt-2">
              <EmptyState art="search" title="No customer found.">
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="btn-secondary btn-sm"
                >
                  Clear search
                </button>
              </EmptyState>
            </div>
          ) : (
            <div className="card mt-2 divide-y divide-line overflow-hidden">
              {filtered.map((c, i) => {
                const overdue =
                  c.balance > 0 && c.reminderDate !== null && c.reminderDate < today;
                const isNew = !seen.current.has(c.id);
                return (
                  <div
                    key={c.id}
                    className={`row-rule group flex items-center gap-1 pr-2 transition-colors hover:bg-paper/60 ${
                      isNew ? "row-enter" : ""
                    }`}
                    style={
                      isNew
                        ? ({ "--row-delay": `${Math.min(i, 8) * 35}ms` } as React.CSSProperties)
                        : undefined
                    }
                  >
                    <Link
                      href={`/customers/${c.id}`}
                      className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 sm:px-5"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                        {initials(c.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[15px] font-medium text-ink">
                            {c.name}
                          </span>
                          {overdue ? (
                            <span className="shrink-0 rounded-md bg-danger-soft px-1.5 py-0.5 text-[11px] font-medium text-danger">
                              Overdue
                            </span>
                          ) : null}
                        </div>
                        <div className="num mt-0.5 text-[13px] text-muted">
                          {formatPhone(c.phone)}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div
                          className={`num text-[15px] font-semibold ${
                            c.balance > 0 ? "text-ink" : "text-muted"
                          }`}
                        >
                          {c.balance > 0 ? formatMoney(c.balance) : "Settled"}
                        </div>
                        {c.lastEntryDate ? (
                          <div className="mt-0.5 text-xs text-muted">
                            {c.lastEntryDate.slice(8, 10)}/{c.lastEntryDate.slice(5, 7)}
                          </div>
                        ) : null}
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDrawer({ kind: "quick", customer: c })}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-accent-soft hover:text-accent active:scale-95"
                      aria-label={`Add entry for ${c.name}`}
                      title="Add entry"
                    >
                      <Plus className="h-[18px] w-[18px]" />
                    </button>
                    <ChevronRight className="hidden h-4 w-4 shrink-0 text-muted/60 transition-transform duration-200 group-hover:translate-x-0.5 sm:block" />
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {drawer?.kind === "add" ? (
        <Drawer title="Add customer" onClose={() => setDrawer(null)}>
          <CustomerForm
            onDone={() => {
              setDrawer(null);
              router.refresh();
            }}
          />
        </Drawer>
      ) : null}

      {drawer?.kind === "quick" ? (
        <Drawer title="Add entry" onClose={() => setDrawer(null)}>
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
              {initials(drawer.customer.name)}
            </div>
            <div>
              <div className="text-sm font-medium text-ink">{drawer.customer.name}</div>
              <div className="num text-xs text-muted">
                Baaki {formatMoney(drawer.customer.balance)}
              </div>
            </div>
          </div>
          <AddEntryForm
            customerId={drawer.customer.id}
            today={today}
            onSaved={() => {
              setDrawer(null);
              router.refresh();
            }}
          />
        </Drawer>
      ) : null}
    </div>
  );
}
