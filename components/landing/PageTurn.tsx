"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Wraps a landing section so it turns flat from the cloth spine like the next
 * page of a khata when it scrolls into view. Without JS (or with reduced
 * motion) the section simply sits flat and visible.
 */
export default function PageTurn({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [folded, setFolded] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    // Fold only when the section is still below the fold.
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.9) setFolded(true);

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          window.setTimeout(() => setFolded(false), 60);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`page-turn ${folded ? "is-folded" : ""} ${className}`}>
      <div className="page-turn__leaf">{children}</div>
    </div>
  );
}
