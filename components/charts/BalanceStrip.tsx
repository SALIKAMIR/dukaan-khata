"use client";

import { useState } from "react";
import { formatMoney, monthLabel, monthLabelFull } from "@/lib/format";

type Point = { key: string; label: string; balance: number };

export default function BalanceStrip({ points }: { points: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...points.map((p) => p.balance), 0);
  const hovered = hover !== null ? points[hover] : null;

  return (
    <div>
      <div className="relative mt-5 h-28">
        <div aria-hidden className="absolute inset-x-0 bottom-0 border-t border-line" />
        <div className="absolute inset-0 flex items-end gap-2 sm:gap-4">
          {points.map((p, i) => {
            const h = p.balance > 0 && max > 0 ? Math.max((p.balance / max) * 100, 4) : 0;
            const isLast = i === points.length - 1;
            const active = hover === i;
            return (
              <div
                key={p.key}
                tabIndex={0}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover((hcur) => (hcur === i ? null : hcur))}
                onFocus={() => setHover(i)}
                onBlur={() => setHover((hcur) => (hcur === i ? null : hcur))}
                aria-label={`${p.label}: baaki ${formatMoney(p.balance)}`}
                className="group relative flex h-full flex-1 items-end outline-none"
              >
                <div
                  className={`chart-bar w-full rounded-t-[3px] transition-colors ${
                    isLast ? "bg-accent" : active ? "bg-accent/50" : "bg-accent/25"
                  }`}
                  style={
                    {
                      height: `${h}%`,
                      "--bar-delay": `${i * 70}ms`,
                    } as React.CSSProperties
                  }
                />
              </div>
            );
          })}
        </div>

        {hovered ? (
          <div
            className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full"
            style={{ left: `${((hover! + 0.5) / points.length) * 100}%` }}
          >
            <div className="rounded-lg border border-ink/10 bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-paper shadow-sm">
              <span className="text-paper/70">{monthLabelFull(hovered.key)}</span>
              <span className="num ml-2 font-medium">{formatMoney(hovered.balance)}</span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-2 flex gap-2 sm:gap-4">
        {points.map((p, i) => (
          <div
            key={p.key}
            className={`flex-1 text-center text-[11px] sm:text-xs ${
              i === points.length - 1 ? "font-medium text-ink" : "text-muted"
            }`}
          >
            {p.label || monthLabel(p.key)}
          </div>
        ))}
      </div>
    </div>
  );
}
