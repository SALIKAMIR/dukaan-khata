import Reveal from "@/components/motion/Reveal";
import CountUp from "@/components/motion/CountUp";
import { formatDateShort, formatMoney } from "@/lib/format";

export type LedgerPreviewRow = {
  id: string;
  type: string;
  amount: number;
  note: string | null;
  date: string;
  runningBalance: number;
};

/**
 * A ruled khata page for the landing page. Rows draw in one after another as
 * they scroll into view, and each running balance counts up from the row above.
 */
export default function RuledLedger({
  rows,
  shopName,
}: {
  rows: LedgerPreviewRow[];
  shopName: string;
}) {
  return (
    <div className="khata-page">
      <div
        aria-hidden
        className="cloth-spine absolute inset-y-0 left-0 w-4 sm:w-5"
      />
      <div className="relative pl-4 sm:pl-5">
        <div className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-6">
          <div className="eyebrow">Khata · {shopName}</div>
          <span className="text-xs text-muted">Running baaki</span>
        </div>

        <div className="hidden grid-cols-[52px_1fr_84px_96px] gap-3 border-b border-line px-4 py-2 sm:grid sm:px-6">
          <span className="eyebrow text-[9px]">Date</span>
          <span className="eyebrow text-[9px]">Details</span>
          <span className="eyebrow text-right text-[9px]">Amount</span>
          <span className="eyebrow text-right text-[9px]">Baaki</span>
        </div>

        <div>
          {rows.map((e, i) => {
            const isUdhaar = e.type === "UDHAAR";
            const prev = i === 0 ? 0 : rows[i - 1].runningBalance;
            return (
              <Reveal key={e.id} variant="ink" delay={Math.min(i, 6) * 70}>
                <div className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 px-4 py-3.5 sm:grid-cols-[52px_1fr_84px_96px] sm:items-center sm:gap-3 sm:px-6">
                  <div className="num text-xs text-muted max-sm:col-start-1 max-sm:row-start-2 sm:order-1">
                    {formatDateShort(e.date)}
                  </div>
                  <div className="min-w-0 max-sm:col-start-1 max-sm:row-start-1 sm:order-2">
                    <div className="truncate text-sm text-ink">
                      {isUdhaar ? "Udhaar" : "Payment"}
                      {e.note ? <span className="text-muted"> · {e.note}</span> : null}
                    </div>
                  </div>
                  <div
                    className={`num self-end text-right text-sm font-semibold max-sm:col-start-2 max-sm:row-start-1 sm:order-3 sm:self-auto ${
                      isUdhaar ? "text-ink" : "text-accent"
                    }`}
                  >
                    {isUdhaar ? "+" : "−"}
                    {formatMoney(e.amount)}
                  </div>
                  <div className="num text-right text-xs text-ink max-sm:col-start-2 max-sm:row-start-2 sm:order-4 sm:text-sm">
                    <span className="text-muted sm:hidden">Baaki </span>
                    <CountUp
                      value={e.runningBalance}
                      from={prev}
                      duration={560}
                      delay={140 + Math.min(i, 6) * 150}
                      money
                    />
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </div>
  );
}
