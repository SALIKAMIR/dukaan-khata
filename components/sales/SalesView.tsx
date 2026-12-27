"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import type { SaleListRow } from "@/lib/sales";
import { billNoText, paymentLabel } from "@/lib/sales";
import { formatDateShort, formatMoney } from "@/lib/format";
import EmptyState from "@/components/EmptyState";

const MODES = ["ALL", "CASH", "UPI", "UDHAAR"] as const;

function ModeBadge({ mode }: { mode: string }) {
  const udhaar = mode === "UDHAAR";
  return (
    <span
      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
        udhaar ? "bg-accent-soft text-accent" : "bg-paper text-ink-soft"
      }`}
    >
      {paymentLabel(mode)}
    </span>
  );
}

export default function SalesView({ sales }: { sales: SaleListRow[] }) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<(typeof MODES)[number]>("ALL");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sales.filter((s) => {
      if (mode !== "ALL" && s.paymentMode !== mode) return false;
      if (from && s.date < from) return false;
      if (to && s.date > to) return false;
      if (!q) return true;
      return (
        billNoText(s.billNo).includes(q) ||
        String(s.billNo) === q.replace(/^#/, "") ||
        (s.customerName ?? "").toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
      );
    });
  }, [sales, query, mode, from, to]);

  const hasSales = sales.length > 0;
  const filteredTotal = filtered
    .filter((s) => s.status === "COMPLETED")
    .reduce((sum, s) => sum + s.total, 0);
  const filtersOn = query.trim() !== "" || mode !== "ALL" || from !== "" || to !== "";

  const clearFilters = () => {
    setQuery("");
    setMode("ALL");
    setFrom("");
    setTo("");
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="eyebrow">Shop</div>
          <h1 className="display mt-2 text-[28px] leading-none text-ink">Sales</h1>
        </div>
        {hasSales ? (
          <Link href="/sales/new" className="btn-primary btn-sm">
            <Plus className="h-4 w-4" />
            New sale
          </Link>
        ) : null}
      </div>

      {!hasSales ? (
        <div className="card mt-6">
          <EmptyState art="receipt" title="No sales yet.">
            <Link href="/sales/new" className="btn-primary">
              <Plus className="h-4 w-4" />
              New sale
            </Link>
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs text-muted">
            <span className="num">
              {filtered.length} {filtered.length === 1 ? "bill" : "bills"}
            </span>
            <span className="num">Total {formatMoney(filteredTotal)}</span>
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search bill number, customer or item"
              aria-label="Search sales"
              className="field pl-10"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as (typeof MODES)[number])}
              aria-label="Filter by payment mode"
              className="field w-auto py-1.5 text-[13px]"
            >
              <option value="ALL">All payments</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="UDHAAR">Udhaar</option>
            </select>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              aria-label="From date"
              max={to || undefined}
              className="field num w-auto py-1.5 text-[13px]"
            />
            <span className="text-xs text-muted">to</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              aria-label="To date"
              min={from || undefined}
              className="field num w-auto py-1.5 text-[13px]"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="card mt-3">
              <EmptyState art="search" title="No bill found.">
                <button type="button" onClick={clearFilters} className="btn-secondary btn-sm">
                  Clear filters
                </button>
              </EmptyState>
            </div>
          ) : (
            <div className="card mt-3 divide-y divide-line overflow-hidden">
              {filtered.map((s) => (
                <Link
                  key={s.id}
                  href={`/sales/${s.id}`}
                  className={`row-rule flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-paper/60 sm:px-5 ${
                    s.status === "RETURNED" ? "opacity-70" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="num text-sm font-semibold text-ink">
                        #{billNoText(s.billNo)}
                      </span>
                      {s.status === "RETURNED" ? (
                        <span className="shrink-0 rounded-md bg-paper px-1.5 py-0.5 text-[11px] font-medium text-muted">
                          Returned
                        </span>
                      ) : (
                        <ModeBadge mode={s.paymentMode} />
                      )}
                      <span className="num text-xs text-muted">{formatDateShort(s.date)}</span>
                    </div>
                    <div className="mt-0.5 truncate text-sm text-ink">
                      {s.customerName ?? "Walk-in"}
                    </div>
                    <div className="truncate text-xs text-muted">{s.summary}</div>
                  </div>
                  <div className="num shrink-0 text-right text-[15px] font-semibold text-ink">
                    {formatMoney(s.total)}
                  </div>
                </Link>
              ))}
            </div>
          )}
          {filtersOn && filtered.length === 0 ? null : null}
        </>
      )}
    </div>
  );
}
