"use client";

import { useEffect, useRef, useState } from "react";
import { formatMoney, monthLabel, monthLabelFull } from "@/lib/format";

type Point = { key: string; label: string; balance: number };

const HEIGHT = 128;
const TOP = 18;
const BOTTOM = 14;
const PAD_X = 12;

/**
 * "Baaki over time" as a hand-drawn ink line: the stroke draws itself from
 * left to right when it scrolls into view, with a dot on the latest point.
 * Hover or focus any month for the value.
 */
export default function BalanceStrip({ points }: { points: Point[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [shown, setShown] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.clientWidth));
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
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

  const n = points.length;
  const max = Math.max(...points.map((p) => p.balance), 0);
  const innerH = HEIGHT - TOP - BOTTOM;
  const stepX = n > 1 ? (width - PAD_X * 2) / (n - 1) : 0;
  const baseline = HEIGHT - BOTTOM;

  const coords = points.map((p, i) => {
    const ratio = max > 0 ? Math.max(p.balance, 0) / max : 0;
    return {
      x: PAD_X + i * stepX,
      y: TOP + innerH - ratio * innerH,
    };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");
  const areaPath =
    coords.length > 0
      ? `${linePath} L${coords[n - 1].x.toFixed(1)} ${baseline} L${coords[0].x.toFixed(
          1,
        )} ${baseline} Z`
      : "";

  const last = coords[n - 1];
  const hovered = hover !== null ? points[hover] : null;
  const hoverCoord = hover !== null ? coords[hover] : null;

  return (
    <div>
      <div ref={wrapRef} className="relative mt-4" style={{ height: HEIGHT }}>
        {/* Ruled guide lines */}
        <div aria-hidden className="absolute inset-x-0 border-t border-line" style={{ top: TOP }} />
        <div
          aria-hidden
          className="absolute inset-x-0 border-t border-line/70"
          style={{ top: TOP + innerH / 2 }}
        />
        <div aria-hidden className="absolute inset-x-0 border-t border-line" style={{ bottom: BOTTOM }} />

        {width > 0 ? (
          <svg
            width={width}
            height={HEIGHT}
            className="absolute inset-0 overflow-visible"
            aria-hidden="true"
          >
            <path
              d={areaPath}
              className={`strip-area ${shown ? "is-on" : ""}`}
              fill="var(--color-accent)"
              fillOpacity="0.09"
            />
            <path
              d={linePath}
              pathLength={1}
              className={`strip-line ${shown ? "is-on" : ""}`}
              fill="none"
              stroke="var(--color-accent)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {hoverCoord ? (
              <>
                <line
                  x1={hoverCoord.x}
                  x2={hoverCoord.x}
                  y1={TOP - 6}
                  y2={baseline}
                  stroke="var(--color-line-strong)"
                  strokeDasharray="3 3"
                />
                <circle
                  cx={hoverCoord.x}
                  cy={hoverCoord.y}
                  r="4.5"
                  fill="var(--color-card)"
                  stroke="var(--color-accent)"
                  strokeWidth="2"
                />
              </>
            ) : null}

            {last ? (
              <g
                className={`strip-dot ${shown ? "is-on" : ""}`}
                style={{ transform: `translate(${last.x}px, ${last.y}px)` }}
              >
                <circle r="8" fill="var(--color-accent)" className="strip-pulse" />
                <circle
                  r="4"
                  fill="var(--color-accent)"
                  stroke="var(--color-card)"
                  strokeWidth="2"
                />
              </g>
            ) : null}
          </svg>
        ) : null}

        {/* Hover / focus targets, one per month */}
        <div className="absolute inset-0 flex">
          {points.map((p, i) => (
            <div
              key={p.key}
              tabIndex={0}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover((h) => (h === i ? null : h))}
              onFocus={() => setHover(i)}
              onBlur={() => setHover((h) => (h === i ? null : h))}
              aria-label={`${p.label}: baaki ${formatMoney(p.balance)}`}
              className="h-full flex-1 outline-none"
            />
          ))}
        </div>

        {hovered ? (
          <div
            className="pointer-events-none absolute -top-1 z-10 -translate-x-1/2 -translate-y-full"
            style={{ left: `${((hover! + 0.5) / n) * 100}%` }}
          >
            <div className="rounded-lg border border-ink/10 bg-ink px-3 py-1.5 text-xs whitespace-nowrap text-paper shadow-sm">
              <span className="text-paper/70">{monthLabelFull(hovered.key)}</span>
              <span className="num ml-2 font-medium">{formatMoney(hovered.balance)}</span>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-2 flex">
        {points.map((p, i) => (
          <div
            key={p.key}
            className={`flex-1 text-center text-[11px] sm:text-xs ${
              hover === i || (hover === null && i === n - 1)
                ? "font-medium text-ink"
                : "text-muted"
            }`}
          >
            {p.label || monthLabel(p.key)}
          </div>
        ))}
      </div>
    </div>
  );
}
