import BrandMark from "@/components/BrandMark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Editorial side panel on desktop */}
      <aside className="ruled-paper-light relative hidden flex-col justify-between overflow-hidden bg-accent px-12 py-12 text-[#f3f1e8] lg:flex xl:px-16">
        <BrandMark
          size={280}
          label="DK"
          light
          decorative
          className="pointer-events-none absolute -right-16 -bottom-20 opacity-[0.08]"
        />
        <div className="anim-rise relative flex items-center gap-3">
          <BrandMark size={38} label="DK" light />
          <div>
            <div className="display text-lg leading-none text-[#f6f4ee]">Dukaan Khata</div>
            <div className="eyebrow mt-1.5 text-[9px] text-[#f3f1e8]/70">Udhaar ledger</div>
          </div>
        </div>
        <div className="anim-rise relative max-w-md" style={{ "--delay": "80ms" } as React.CSSProperties}>
          <h1 className="display text-[44px] leading-[1.05] text-[#f6f4ee] xl:text-[52px]">
            Har udhaar, har payment — ek saaf khata.
          </h1>
          <div className="mt-7 h-px w-14 bg-[#f3f1e8]/35" />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-[#f3f1e8]/80">
            Customers, baaki, reminders and reports for a small shop. One page for every
            customer, one tap for a WhatsApp reminder.
          </p>
        </div>
        <div
          className="anim-rise relative grid max-w-md grid-cols-3 gap-6 border-t border-[#f3f1e8]/20 pt-7 text-[13px] text-[#f3f1e8]/75"
          style={{ "--delay": "160ms" } as React.CSSProperties}
        >
          <div>
            <div className="display text-2xl text-[#f6f4ee]">Ledger</div>
            <div className="mt-1">Udhaar, payment, running baaki</div>
          </div>
          <div>
            <div className="display text-2xl text-[#f6f4ee]">Reminder</div>
            <div className="mt-1">One tap on WhatsApp</div>
          </div>
          <div>
            <div className="display text-2xl text-[#f6f4ee]">Report</div>
            <div className="mt-1">Six months, top customers</div>
          </div>
        </div>
      </aside>

      {/* Form column */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-sm">
          <div className="anim-rise mb-8 text-center lg:hidden">
            <div className="flex justify-center">
              <BrandMark size={48} label="DK" />
            </div>
            <div className="display mt-3 text-2xl text-ink">Dukaan Khata</div>
            <div className="eyebrow mt-2 text-[10px]">Udhaar ledger for small shops</div>
          </div>
          <div
            className="anim-rise"
            style={{ "--delay": "120ms" } as React.CSSProperties}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
