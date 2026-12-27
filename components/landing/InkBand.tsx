"use client";

import { useEffect, useRef, useState } from "react";
import CountUp from "@/components/motion/CountUp";

/**
 * Full-width deep green band: the statement number counts up and a hand-drawn
 * underline inks itself once the band is in view.
 */
export default function InkBand({ value, shopName }: { value: number; shopName: string }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="ink-band" aria-label="Collected this month">
      <div className="ink-band__inner">
        <div className="eyebrow">Wasool hua is mahine · {shopName}</div>
        <div className="ink-band__num display">
          <CountUp value={value} money duration={1400} />
        </div>
        <svg
          className={`ink-band__under ${on ? "is-on" : ""}`}
          viewBox="0 0 440 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            pathLength={1}
            d="M6 10c54-6 112-8 166-5 58 3 110 5 160 1 36-3 68-4 102-1"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </svg>
        <p className="ink-band__line">
          Har rupee ka hisab ek jagah. Khata kholo, baaki dekho, reminder bhejo.
        </p>
      </div>
    </section>
  );
}
