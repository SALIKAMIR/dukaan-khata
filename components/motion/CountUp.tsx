"use client";

import { useEffect, useRef, useState } from "react";
import { formatMoney } from "@/lib/format";

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Counts from `from` (or the old value) to `value` when it first scrolls into
 * view. When `value` changes later, it ticks from the value on screen to the
 * new one with a soft roll. Shows the final value when motion is reduced.
 */
export default function CountUp({
  value,
  from = 0,
  duration = 750,
  delay = 0,
  money = false,
  roll = true,
  className = "",
}: {
  value: number;
  from?: number;
  duration?: number;
  delay?: number;
  money?: boolean;
  roll?: boolean;
  className?: string;
}) {
  const [display, setDisplay] = useState(from);
  const [rollKey, setRollKey] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const displayRef = useRef(from);
  const started = useRef(false);
  const valueRef = useRef(value);
  valueRef.current = value;

  // Printing always shows the final number, never an in-flight count.
  useEffect(() => {
    const onPrint = () => {
      displayRef.current = valueRef.current;
      setDisplay(valueRef.current);
    };
    window.addEventListener("beforeprint", onPrint);
    return () => window.removeEventListener("beforeprint", onPrint);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReduced()) {
      displayRef.current = value;
      setDisplay(value);
      return;
    }

    let raf = 0;
    let timer = 0;
    let cancelled = false;
    let io: IntersectionObserver | null = null;
    let offOpen: (() => void) | null = null;

    const animateTo = (to: number, ms: number) => {
      const startVal = displayRef.current;
      if (startVal === to) return;
      const t0 = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        const t = Math.min((now - t0) / ms, 1);
        const v = Math.round(startVal + (to - startVal) * easeOutCubic(t));
        displayRef.current = v;
        setDisplay(v);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const tickFrom = (to: number, ms: number, wait: number, withRoll: boolean) => {
      timer = window.setTimeout(() => {
        if (cancelled) return;
        if (withRoll) setRollKey((k) => k + 1);
        animateTo(to, ms);
      }, wait);
    };

    if (!started.current) {
      let began = false;
      const begin = () => {
        if (began || cancelled) return;
        began = true;
        started.current = true;
        tickFrom(valueRef.current, duration, delay, false);
      };
      const whenOpeningDone = () => {
        if (document.documentElement.classList.contains("dk-open")) {
          const onOpen = () => {
            offOpen?.();
            offOpen = null;
            begin();
          };
          offOpen = () => window.removeEventListener("dk:opened", onOpen);
          window.addEventListener("dk:opened", onOpen);
        } else {
          begin();
        }
      };
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver(
          (entries) => {
            if (entries[0]?.isIntersecting) {
              io?.disconnect();
              io = null;
              whenOpeningDone();
            }
          },
          { threshold: 0.2 },
        );
        io.observe(el);
      } else {
        whenOpeningDone();
      }
    } else {
      // Value changed after the first count: tick from what is on screen now.
      tickFrom(value, Math.min(duration, 520), 0, roll);
    }

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      io?.disconnect();
      offOpen?.();
    };
  }, [value, duration, delay, roll]);

  const text = money
    ? formatMoney(display)
    : new Intl.NumberFormat("en-IN").format(display);

  return (
    <span ref={ref} className={`num ${className}`}>
      <span key={rollKey} className={roll && rollKey > 0 ? "count-roll" : "inline-block"}>
        {text}
      </span>
    </span>
  );
}
