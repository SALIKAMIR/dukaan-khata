"use client";

import type React from "react";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/**
 * Rubber stamp for the customer statement: "Paid" when the baaki is zero,
 * "Baaki" otherwise. It rotates in and presses onto the page on load.
 */
export default function StatementStamp({ paid }: { paid: boolean }) {
  return (
    <div
      className={`statement-stamp ${paid ? "is-paid" : "is-due"}`}
      role="img"
      aria-label={paid ? "Paid stamp" : "Baaki stamp"}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full">
        <g fill="none" stroke="currentColor">
          <circle
            className="stamp-draw"
            pathLength={1}
            style={delay(120)}
            cx="60"
            cy="60"
            r="54"
            strokeWidth="3"
          />
          <circle
            className="stamp-fade"
            cx="60"
            cy="60"
            r="46"
            strokeWidth="1.2"
            strokeDasharray="3 4"
          />
        </g>
        <text
          className="stamp-fade"
          style={delay(260)}
          x="60"
          y="67"
          textAnchor="middle"
          fontFamily="var(--font-display), Georgia, serif"
          fontWeight={700}
          fontSize={paid ? 27 : 24}
          letterSpacing="1"
          fill="currentColor"
        >
          {paid ? "PAID" : "BAAKI"}
        </text>
        <text
          className="stamp-fade"
          style={delay(340)}
          x="60"
          y="83"
          textAnchor="middle"
          fontSize="7"
          letterSpacing="1.6"
          fill="currentColor"
        >
          DUKAAN KHATA
        </text>
      </svg>
    </div>
  );
}
