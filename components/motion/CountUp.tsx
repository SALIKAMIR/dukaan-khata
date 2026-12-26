"use client";

import { useEffect, useRef, useState } from "react";
import { formatMoney } from "@/lib/format";

export default function CountUp({
  value,
  duration = 750,
  delay = 0,
  money = false,
  className = "",
}: {
  value: number;
  duration?: number;
  delay?: number;
  money?: boolean;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    setDisplay(0);
    started.current = false;
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value);
      return;
    }

    let raf = 0;
    let timer = 0;
    let cancelled = false;

    const run = () => {
      if (started.current || cancelled) return;
      started.current = true;
      timer = window.setTimeout(() => {
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplay(Math.round(value * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, delay);
    };

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            io?.disconnect();
            run();
          }
        },
        { threshold: 0.2 },
      );
      io.observe(el);
    } else {
      run();
    }

    return () => {
      cancelled = true;
      io?.disconnect();
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [value, duration, delay]);

  return (
    <span ref={ref} className={`num ${className}`}>
      {money ? formatMoney(display) : new Intl.NumberFormat("en-IN").format(display)}
    </span>
  );
}
