"use client";

import { useEffect, useRef, useState } from "react";
import { formatMoney, monthLabel, monthLabelFull } from "@/lib/format";

type MonthPoint = { key: string; given: number; received: number };

function niceMax(v: number): number {
  if (v <= 0) return 100;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 5 ? 5 : n <= 8 ? 8 : 10;
  return step * pow;
}

function axisLabel(v: number): string {
  if (v === 0) return "₹0";
  if (v >= 100000) return `₹${(v / 100000).toFixed(v % 100000 === 0 ? 0 : 1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`;
  return `₹${v}`;
}

export default function BarChart({ months }: { months: MonthPoint[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const max = Math.max(...months.map((m) => Math.max(m.given, m.received)), 0);
  const top = niceMax(max);
  const ticks = [1, 0.75, 0.5, 0.25, 0];
  const hovered = hover !== null ? months[hover] : null;

  // Bars grow one by one when the chart scrolls into view.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={rootRef} className={shown ? "chart-in" : ""}>
      <div className="mt-5 flex items-center gap-5 text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-[2px] bg-accent" />
          Udhaar given
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-[2px] bg-accent/30" />
          Payment received
        </span>
      </div>

      <div className="mt-4 flex gap-2">
        {/* Axis */}
        <div className="flex h-48 w-9 shrink-0 flex-col justify-between pb-7 text-right text-[10px] text-muted sm:w-11 sm:text-[11px]">
          {ticks.map((t) => (
            <span key={t} className="num leading-none">
              {axisLabel(top * t)}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          <div className="relative h-48">
            {/* Grid lines */}
            {ticks.map((t) => (
              <div
                key={t}
                aria-hidden
                className="absolute inset-x-0 border-t border-line"
                style={{ bottom: `${t * 100}%` }}
              />
            ))}

            {/* Bars */}
            <div className="absolute inset-0 flex items-end">
              {months.map((m, i) => {
                const givenH = m.given > 0 ? Math.max((m.given / top) * 100, 1.5) : 0;
                const receivedH =
                  m.received > 0 ? Math.max((m.received / top) * 100, 1.5) : 0;
                const active = hover === i;
                return (
                  <div
                    key={m.key}
                    tabIndex={0}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover((h) => (h === i ? null : h))}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover((h) => (h === i ? null : h))}
                    aria-label={`${monthLabelFull(m.key)}: given ${formatMoney(m.given)}, received ${formatMoney(m.received)}`}
                    className="group relative flex h-full flex-1 items-end justify-center gap-1.5 outline-none sm:gap-2.5"
                  >
                    <div
                      className="chart-bar w-[9px] rounded-t-[2px] bg-accent transition-colors sm:w-2.5"
                      style={
                        {
                          height: `${givenH}%`,
                          "--bar-delay": `${i * 70}ms`,
                        } as React.CSSProperties
                      }
                    />
                    <div
                      className="chart-bar w-[9px] rounded-t-[2px] bg-accent/30 transition-colors sm:w-2.5"
                      style={
                        {
                          height: `${receivedH}%`,
                          "--bar-delay": `${i * 70 + 40}ms`,
                        } as React.CSSProperties
                      }
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-full rounded-sm bg-ink/[0.025] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                  </div>
                );
              })}
            </div>

            {/* Tooltip */}
            {hovered && hover !== null ? (
              <div
                className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full transition-opacity duration-150"
                style={{ left: `${((hover + 0.5) / months.length) * 100}%` }}
              >
                <div className="min-w-[150px] rounded-lg border border-ink/10 bg-ink px-3 py-2 text-xs text-paper shadow-sm">
                  <div className="font-medium">{monthLabelFull(hovered.key)}</div>
                  <div className="mt-1.5 flex items-center justify-between gap-4">
                    <span className="text-paper/70">Given</span>
                    <span className="num font-medium">{formatMoney(hovered.given)}</span>
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-4">
                    <span className="text-paper/70">Received</span>
                    <span className="num font-medium">{formatMoney(hovered.received)}</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Month labels */}
          <div className="flex">
            {months.map((m) => (
              <div
                key={m.key}
                className={`flex-1 pt-2 text-center text-[11px] transition-colors sm:text-xs ${
                  hover === months.findIndex((x) => x.key === m.key) && hover !== null
                    ? "font-medium text-ink"
                    : "text-muted"
                }`}
              >
                {monthLabel(m.key)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
