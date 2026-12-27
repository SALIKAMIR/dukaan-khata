"use client";

import { useRef, useState } from "react";
import CountUp from "@/components/motion/CountUp";
import BalanceStrip from "@/components/charts/BalanceStrip";
import { formatDateShort, formatMoney, formatPhone, initials } from "@/lib/format";

type Point = { key: string; label: string; balance: number };

export type HeroEntry = {
  id: string;
  type: string;
  amount: number;
  note: string | null;
  date: string;
  runningBalance: number;
};

type Row = {
  id: string;
  type: "UDHAAR" | "PAYMENT";
  amount: number;
  label: string;
  runningBalance: number;
};

const UDHAAR_STEPS = [500, 300, 1000, 250];
const PAYMENT_STEPS = [200, 500, 300, 100];

/**
 * The sample khata in the landing hero. A visitor can add udhaar or a payment
 * on the sample card: the baaki ticker rolls, the ruled strip changes and the
 * new row slides in. Nothing is saved and no account is needed.
 */
export default function HeroLedger({
  name,
  phone,
  balance: startBalance,
  entries,
  shopName,
  series,
}: {
  name: string;
  phone: string;
  balance: number;
  entries: HeroEntry[];
  shopName: string;
  series: Point[];
}) {
  const [balance, setBalance] = useState(startBalance);
  const [rows, setRows] = useState<Row[]>(() =>
    entries.map((e) => ({
      id: e.id,
      type: e.type === "UDHAAR" ? "UDHAAR" : "PAYMENT",
      amount: e.amount,
      label: formatDateShort(e.date),
      runningBalance: e.runningBalance,
    })),
  );
  const [points, setPoints] = useState<Point[]>(series);
  const seq = useRef(0);
  const step = useRef({ u: 0, p: 0 });

  const add = (type: "UDHAAR" | "PAYMENT") => {
    let amount: number;
    if (type === "UDHAAR") {
      amount = UDHAAR_STEPS[step.current.u % UDHAAR_STEPS.length];
      step.current.u += 1;
    } else {
      if (balance <= 0) return;
      amount = Math.min(PAYMENT_STEPS[step.current.p % PAYMENT_STEPS.length], balance);
      step.current.p += 1;
      if (amount <= 0) return;
    }
    const next = type === "UDHAAR" ? balance + amount : balance - amount;
    seq.current += 1;
    setBalance(next);
    setRows((cur) =>
      [
        {
          id: `live-${seq.current}`,
          type,
          amount,
          label: "Today",
          runningBalance: next,
        },
        ...cur,
      ].slice(0, 4),
    );
    setPoints((cur) =>
      cur.map((p, i) =>
        i === cur.length - 1
          ? { ...p, balance: Math.max(p.balance + (next - balance), 0) }
          : p,
      ),
    );
  };

  return (
    <div className="relative">
      <div
        className="anim-rise hero-rise card p-5 shadow-[0_1px_0_rgba(29,35,32,0.04)] sm:p-6"
        style={{ "--delay": "180ms" } as React.CSSProperties}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
            {initials(name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[15px] font-medium text-ink">{name}</div>
            <div className="text-xs text-muted">{formatPhone(phone)}</div>
          </div>
          <span className="rounded-md border border-line px-2 py-1 text-[11px] font-medium text-muted">
            {shopName}
          </span>
        </div>

        <div className="mt-5 flex items-end justify-between border-b border-line pb-5">
          <div>
            <div className="eyebrow">Baaki</div>
            <div
              className="display mt-1.5 text-[34px] leading-none text-accent"
              aria-live="polite"
            >
              <CountUp value={balance} money />
            </div>
          </div>
          <div className="text-right text-xs text-muted">
            <div>{rows.length} recent entries</div>
            <div className="mt-0.5">{balance === 0 ? "Settled" : "Live khata"}</div>
          </div>
        </div>

        <div className="divide-y divide-line">
          {rows.map((e) => {
            const isUdhaar = e.type === "UDHAAR";
            return (
              <div key={e.id} className="row-enter flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <div className="text-sm text-ink">{isUdhaar ? "Udhaar" : "Payment"}</div>
                  <div className="num mt-0.5 text-xs text-muted">
                    {e.label} · Baaki {formatMoney(e.runningBalance)}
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
              </div>
            );
          })}
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <span className="eyebrow mr-auto text-[10px]">Sample khata</span>
          <button
            type="button"
            onClick={() => add("UDHAAR")}
            className="btn-primary btn-sm"
            aria-label={`Add sample udhaar for ${name}`}
          >
            + Udhaar
          </button>
          <button
            type="button"
            onClick={() => add("PAYMENT")}
            className="btn-secondary btn-sm"
            disabled={balance <= 0}
            aria-label={`Add sample payment for ${name}`}
          >
            + Payment
          </button>
        </div>
      </div>

      <div
        className="anim-rise hero-rise card mt-4 p-5 sm:px-6"
        style={{ "--delay": "280ms" } as React.CSSProperties}
      >
        <div className="flex items-baseline justify-between">
          <div className="eyebrow">Baaki over time</div>
          <div className="text-xs text-muted">Last 6 months</div>
        </div>
        <BalanceStrip points={points} />
      </div>
    </div>
  );
}
