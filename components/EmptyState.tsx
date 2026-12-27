import type React from "react";

type Art = "khata" | "page" | "search" | "check" | "box" | "receipt";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function ArtSvg({ art }: { art: Art }) {
  const common = {
    viewBox: "0 0 96 80",
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: "empty-art h-20 w-24",
  };

  if (art === "khata") {
    return (
      <svg {...common}>
        <path
          className="art-draw"
          pathLength={1}
          d="M22 8h54a6 6 0 0 1 6 6v52a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z"
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(120)}
          d="M16 14a6 6 0 0 1 6-6h6v64h-6a6 6 0 0 1-6-6z"
          strokeWidth={2.2}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(230)}
          d="M38 28h32"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(310)}
          d="M38 40h32"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(390)}
          d="M38 52h18"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(520)}
          d="M72 8v16l-5-4-5 4V8"
          strokeWidth={1.6}
        />
      </svg>
    );
  }

  if (art === "page") {
    return (
      <svg {...common}>
        <path
          className="art-draw"
          pathLength={1}
          d="M24 8h32l16 16v46a2 2 0 0 1-2 2H24a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z"
        />
        <path className="art-draw" pathLength={1} style={delay(140)} d="M56 8v16h16" />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(280)}
          d="M32 34h30"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(360)}
          d="M32 44h30"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(440)}
          d="M32 54h16"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(580)}
          d="M64 62l6 6 12-14"
          strokeWidth={2.2}
        />
      </svg>
    );
  }

  if (art === "box") {
    return (
      <svg {...common}>
        <path
          className="art-draw"
          pathLength={1}
          d="M14 28l34-14 34 14v32L48 74 14 60z"
        />
        <path className="art-draw" pathLength={1} style={delay(140)} d="M14 28l34 14 34-14" />
        <path className="art-draw" pathLength={1} style={delay(240)} d="M48 42v32" strokeOpacity={0.55} />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(340)}
          d="M31 21l34 14"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(520)}
          d="M62 30v12l-5-2.5-5 2.5V26"
          strokeWidth={1.7}
        />
      </svg>
    );
  }

  if (art === "receipt") {
    return (
      <svg {...common}>
        <path
          className="art-draw"
          pathLength={1}
          d="M26 8h44v56l-5.5 6-5.5-6-5.5 6-5.5-6-5.5 6-5.5-6-5.5 6-5.5-6z"
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(200)}
          d="M35 24h26"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(280)}
          d="M35 34h26"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(360)}
          d="M35 44h14"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(460)}
          d="M53 44h8"
          strokeWidth={2.2}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(560)}
          d="M35 54h26"
          strokeOpacity={0.4}
        />
      </svg>
    );
  }

  if (art === "search") {
    return (
      <svg {...common}>
        <path
          className="art-draw"
          pathLength={1}
          d="M18 12h34l14 14v42H18a2 2 0 0 1-2-2V14a2 2 0 0 1 2-2z"
        />
        <path className="art-draw" pathLength={1} style={delay(140)} d="M52 12v14h14" />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(280)}
          d="M26 34h20"
          strokeOpacity={0.55}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(360)}
          d="M26 44h12"
          strokeOpacity={0.55}
        />
        <circle className="art-draw" pathLength={1} style={delay(460)} cx="56" cy="46" r="11" />
        <path className="art-draw" pathLength={1} style={delay(620)} d="M64 54l10 10" strokeWidth={2.2} />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path
        className="art-draw"
        pathLength={1}
        d="M14 18h50a6 6 0 0 1 6 6v40H14a2 2 0 0 1-2-2V20a2 2 0 0 1 2-2z"
      />
      <path className="art-draw" pathLength={1} style={delay(120)} d="M14 18v46" />
      <path
        className="art-draw"
        pathLength={1}
        style={delay(240)}
        d="M28 32h28"
        strokeOpacity={0.55}
      />
      <path
        className="art-draw"
        pathLength={1}
        style={delay(320)}
        d="M28 44h16"
        strokeOpacity={0.55}
      />
      <circle className="art-draw" pathLength={1} style={delay(420)} cx="70" cy="56" r="14" strokeWidth={2.1} />
      <path className="art-draw" pathLength={1} style={delay(620)} d="M63 56l5 5 9-11" strokeWidth={2.3} />
    </svg>
  );
}

/** One line-drawn illustration, one short line and one action. */
export default function EmptyState({
  art,
  title,
  className = "",
  children,
}: {
  art: Art;
  title: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col items-center px-6 py-12 text-center ${className}`}>
      <ArtSvg art={art} />
      <div className="display mt-4 text-lg text-ink">{title}</div>
      {children ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{children}</div>
      ) : null}
    </div>
  );
}
