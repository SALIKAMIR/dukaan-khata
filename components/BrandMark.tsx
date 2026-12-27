import type React from "react";

/**
 * Dukaan Khata mark: a cloth-bound ledger booklet with a monogram and a ruled
 * line running through it. Strokes draw in with stroke-dashoffset on first paint.
 * Pass the shop's initials as `label` so each shop owns its copy of the mark.
 */
export default function BrandMark({
  size = 32,
  label = "DK",
  light = false,
  loop = false,
  decorative = false,
  className = "",
}: {
  size?: number;
  label?: string;
  light?: boolean;
  loop?: boolean;
  decorative?: boolean;
  className?: string;
}) {
  const text = (label.trim() || "DK").slice(0, 2).toUpperCase();
  const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={`brand-mark ${light ? "brand-mark--light" : ""} ${
        loop ? "brand-mark--loop" : ""
      } ${className}`}
      role={decorative ? "presentation" : "img"}
      aria-label={decorative ? undefined : "Dukaan Khata"}
      aria-hidden={decorative ? true : undefined}
    >
      {/* Cloth spine */}
      <path
        className="bm-fill"
        style={delay(120)}
        d="M9 10.5A2.5 2.5 0 0 1 11.5 8H16v32h-4.5A2.5 2.5 0 0 1 9 37.5z"
        fill="var(--bm-spine)"
      />
      {/* Cover */}
      <path
        className="bm-draw"
        pathLength={1}
        style={delay(60)}
        d="M16 7h20.5A4.5 4.5 0 0 1 41 11.5v25a4.5 4.5 0 0 1-4.5 4.5H16z"
        fill="none"
        stroke="var(--bm-ink)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Spine stitches */}
      {[13, 20, 27, 34].map((y, i) => (
        <path
          key={y}
          className="bm-fade"
          style={delay(230 + i * 45)}
          d={`M11.4 ${y}h2.8`}
          stroke="var(--bm-paper)"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
      ))}
      {/* Monogram */}
      <text
        className="bm-fade"
        style={delay(400)}
        x="28.5"
        y="21.5"
        textAnchor="middle"
        fontFamily="var(--font-display), Georgia, serif"
        fontWeight={600}
        fontSize={text.length > 1 ? 10.5 : 13.5}
        fill="var(--bm-accent)"
      >
        {text}
      </text>
      {/* Ruled line that runs through the monogram and out of the cover */}
      <path
        className="bm-draw"
        pathLength={1}
        style={delay(260)}
        d="M21 24.5h23"
        fill="none"
        stroke="var(--bm-accent)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        className="bm-draw"
        pathLength={1}
        style={delay(330)}
        d="M21 30.5h14"
        fill="none"
        stroke="var(--bm-rule)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        className="bm-draw"
        pathLength={1}
        style={delay(400)}
        d="M21 36h10"
        fill="none"
        stroke="var(--bm-rule)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
