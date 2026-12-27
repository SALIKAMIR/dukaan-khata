"use client";

import { useEffect, useRef, useState } from "react";
import type React from "react";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

function StepArt({ kind }: { kind: "write" | "remind" | "paid" }) {
  const common = {
    viewBox: "0 0 240 200",
    fill: "none" as const,
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: "text-ink",
  };

  if (kind === "write") {
    return (
      <svg {...common}>
        <path
          className="art-draw"
          pathLength={1}
          style={delay(0)}
          d="M56 22h108a10 10 0 0 1 10 10v136a10 10 0 0 1-10 10H56a10 10 0 0 1-10-10V32a10 10 0 0 1 10-10z"
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(140)}
          d="M46 32a10 10 0 0 1 10-10h8v156h-8a10 10 0 0 1-10-10z"
          stroke="var(--color-accent)"
          strokeWidth={2.4}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(240)}
          d="M86 64h66"
          stroke="var(--color-muted)"
          strokeWidth={1.5}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(320)}
          d="M86 90h66"
          stroke="var(--color-muted)"
          strokeWidth={1.5}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(400)}
          d="M86 116h38"
          stroke="var(--color-muted)"
          strokeWidth={1.5}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(520)}
          d="M86 146h54"
          stroke="var(--color-accent)"
          strokeWidth={3}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(760)}
          d="M162 154l40-40 9 9-40 40-11 2z"
          stroke="var(--color-accent)"
          strokeWidth={2}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(860)}
          d="M196 120l9 9"
          stroke="var(--color-accent)"
          strokeWidth={2}
        />
      </svg>
    );
  }

  if (kind === "remind") {
    return (
      <svg {...common}>
        <path
          className="art-draw"
          pathLength={1}
          style={delay(0)}
          d="M86 18h68a10 10 0 0 1 10 10v144a10 10 0 0 1-10 10H86a10 10 0 0 1-10-10V28a10 10 0 0 1 10-10z"
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(160)}
          d="M106 27h28"
          stroke="var(--color-muted)"
          strokeWidth={1.8}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(260)}
          d="M102 76h36a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6h-18l-10 10v-10h-8a6 6 0 0 1-6-6V82a6 6 0 0 1 6-6z"
          stroke="var(--color-accent)"
          strokeWidth={2.2}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(420)}
          d="M108 87h24"
          stroke="var(--color-muted)"
          strokeWidth={1.6}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(500)}
          d="M108 97h14"
          stroke="var(--color-muted)"
          strokeWidth={1.6}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(680)}
          d="M182 152c12-12 22-26 30-42"
          stroke="var(--color-accent)"
          strokeWidth={2.6}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(800)}
          d="M200 108l12-1-1 12"
          stroke="var(--color-accent)"
          strokeWidth={2.6}
        />
        <path
          className="art-draw"
          pathLength={1}
          style={delay(900)}
          d="M186 164l7 7 13-15"
          stroke="var(--color-accent)"
          strokeWidth={2.6}
        />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path
        className="art-draw"
        pathLength={1}
        style={delay(0)}
        d="M74 24h92v142l-11.5 8-11.5-8-11.5 8-11.5-8-11.5 8-11.5-8-11.5 8-11.5-8z"
      />
      <path
        className="art-draw"
        pathLength={1}
        style={delay(180)}
        d="M90 44h60"
        stroke="var(--color-muted)"
        strokeWidth={1.5}
      />
      <path
        className="art-draw"
        pathLength={1}
        style={delay(260)}
        d="M98 60h44"
        stroke="var(--color-muted)"
        strokeWidth={1.5}
      />
      <circle
        className="art-draw"
        pathLength={1}
        style={delay(420)}
        cx="120"
        cy="104"
        r="26"
        stroke="var(--color-accent)"
        strokeWidth={2.6}
      />
      <text
        className="art-fade"
        style={delay(700)}
        x="120"
        y="113"
        textAnchor="middle"
        fontFamily="var(--font-display), Georgia, serif"
        fontWeight={600}
        fontSize={28}
        fill="var(--color-accent)"
        stroke="none"
      >
        ₹
      </text>
      <path
        className="art-draw"
        pathLength={1}
        style={delay(760)}
        d="M144 136l10 10 22-26"
        stroke="var(--color-accent)"
        strokeWidth={2.8}
      />
    </svg>
  );
}

const STEPS: { n: string; title: string; line: string; art: "write" | "remind" | "paid" }[] = [
  {
    n: "01",
    title: "Udhaar likho",
    line: "Customer chuno, amount daalo. Entry khate me lag jati hai aur baaki turant dikhta hai.",
    art: "write",
  },
  {
    n: "02",
    title: "Reminder bhejo",
    line: "WhatsApp pehle se likhe message ke saath khulta hai. Ek tap, aur yaad aa jati hai.",
    art: "remind",
  },
  {
    n: "03",
    title: "Paisa aane par tick karo",
    line: "Payment add karo, baaki ghat jata hai. Har row ke saath naya baaki dikhta hai.",
    art: "paid",
  },
];

function PinStep({
  step,
  index,
}: {
  step: (typeof STEPS)[number];
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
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
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="pin-step" data-step={index}>
      <article ref={ref} className={`pin-card ${on ? "is-on" : ""}`}>
        <span aria-hidden className="cloth-spine pin-card__spine" />
        <div>
          <div className="eyebrow text-accent">Kadam {step.n}</div>
          <h2 className="display mt-3 text-3xl leading-tight text-ink sm:text-[40px]">
            {step.title}
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">{step.line}</p>
        </div>
        <div className="pin-card__art">
          <StepArt kind={step.art} />
        </div>
      </article>
    </div>
  );
}

export default function PinnedSteps() {
  return (
    <section className="pin-steps" aria-label="How Dukaan Khata works">
      {STEPS.map((step, i) => (
        <PinStep key={step.n} step={step} index={i} />
      ))}
    </section>
  );
}
