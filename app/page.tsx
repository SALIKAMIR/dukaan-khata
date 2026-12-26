import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { getShop } from "@/lib/auth";
import { getLandingData } from "@/lib/data";
import {
  formatDateShort,
  formatMoney,
  formatPhone,
  initials,
  todayStr,
} from "@/lib/format";
import Reveal from "@/components/motion/Reveal";
import CountUp from "@/components/motion/CountUp";
import BarChart from "@/components/charts/BarChart";
import BalanceStrip from "@/components/charts/BalanceStrip";

export default async function HomePage() {
  const shop = await getShop();
  if (shop) redirect("/dashboard");
  const data = await getLandingData();

  return (
    <div className="overflow-x-clip">
      {/* Top bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="display text-lg text-ink">Dukaan Khata</div>
        <div className="flex items-center gap-5">
          <Link href="/login" className="link text-sm font-medium text-ink-soft hover:text-ink">
            Sign in
          </Link>
          <Link href="/signup" className="btn-primary btn-sm">
            Create khata
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-8 pb-16 sm:px-8 md:pt-14 lg:grid-cols-[1.02fr_1fr] lg:gap-14">
        <div>
          <div className="anim-rise eyebrow text-accent">Udhaar ledger for small shops</div>
          <h1
            className="anim-rise display mt-5 text-[40px] leading-[1.02] text-ink sm:text-5xl lg:text-[58px]"
            style={{ "--delay": "70ms" } as React.CSSProperties}
          >
            Udhaar ka hisab, saaf aur seedha.
          </h1>
          <p
            className="anim-rise mt-6 max-w-md text-[16px] leading-relaxed text-ink-soft"
            style={{ "--delay": "140ms" } as React.CSSProperties}
          >
            Ek page par har customer ka udhaar aur payment. Baaki turant dikhta hai,
            reminder WhatsApp par ek tap me jata hai, aur mahine ka hisab ek nazar me.
          </p>
          <div
            className="anim-rise mt-8 flex items-center gap-6"
            style={{ "--delay": "210ms" } as React.CSSProperties}
          >
            <Link href="/signup" className="btn-primary px-5 py-3">
              Create your khata
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="link text-sm font-medium text-ink-soft hover:text-ink">
              Sign in to your shop
            </Link>
          </div>
        </div>

        {/* Live sample cards */}
        {data?.featured ? (
          <div className="relative">
            <div
              className="anim-rise card p-5 shadow-[0_1px_0_rgba(29,35,32,0.04)] sm:p-6"
              style={{ "--delay": "180ms" } as React.CSSProperties}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                  {initials(data.featured.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-medium text-ink">{data.featured.name}</div>
                  <div className="text-xs text-muted">{formatPhone(data.featured.phone)}</div>
                </div>
                <span className="rounded-md border border-line px-2 py-1 text-[11px] font-medium text-muted">
                  {data.shopName}
                </span>
              </div>

              <div className="mt-5 flex items-end justify-between border-b border-line pb-5">
                <div>
                  <div className="eyebrow">Baaki</div>
                  <div className="display mt-1.5 text-[34px] leading-none text-accent">
                    <CountUp value={data.featured.balance} money />
                  </div>
                </div>
                <div className="text-right text-xs text-muted">
                  <div>{data.featured.entries.length} recent entries</div>
                  <div className="mt-0.5">as on {formatDateShort(todayStr())}</div>
                </div>
              </div>

              <div className="divide-y divide-line">
                {data.featured.entries.map((e) => {
                  const isUdhaar = e.type === "UDHAAR";
                  return (
                    <div key={e.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <div className="text-sm text-ink">
                          {isUdhaar ? "Udhaar" : "Payment"}
                          {e.note ? (
                            <span className="text-muted"> · {e.note}</span>
                          ) : null}
                        </div>
                        <div className="mt-0.5 text-xs text-muted">
                          {formatDateShort(e.date)} · Baaki {formatMoney(e.runningBalance)}
                        </div>
                      </div>
                      <div
                        className={`num shrink-0 text-sm font-semibold ${
                          isUdhaar ? "text-ink" : "text-accent"
                        }`}
                      >
                        {isUdhaar ? "+" : "−"}
                        {formatMoney(e.amount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              className="anim-rise card mt-4 p-5 sm:px-6"
              style={{ "--delay": "280ms" } as React.CSSProperties}
            >
              <div className="flex items-baseline justify-between">
                <div className="eyebrow">Baaki over time</div>
                <div className="text-xs text-muted">Last 6 months</div>
              </div>
              <BalanceStrip points={data.balance} />
            </div>
          </div>
        ) : null}
      </section>

      {/* Live numbers strip */}
      {data ? (
        <section className="border-y border-line bg-card">
          <div className="mx-auto grid max-w-6xl grid-cols-3 divide-x divide-line px-5 sm:px-8">
            <Reveal className="px-3 py-8 sm:px-6">
              <div className="eyebrow">Total baaki</div>
              <div className="display mt-2 text-2xl text-accent sm:text-4xl">
                <CountUp value={data.totalBaaki} money />
              </div>
            </Reveal>
            <Reveal className="px-3 py-8 sm:px-6" delay={80}>
              <div className="eyebrow">Customers</div>
              <div className="display mt-2 text-2xl text-ink sm:text-4xl">
                <CountUp value={data.customers} />
              </div>
            </Reveal>
            <Reveal className="px-3 py-8 sm:px-6" delay={160}>
              <div className="eyebrow">Collected this month</div>
              <div className="display mt-2 text-2xl text-ink sm:text-4xl">
                <CountUp value={data.collectedThisMonth} money />
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* 01 Ledger */}
      {data ? (
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="eyebrow text-accent">01 · Ledger</div>
            <h2 className="display mt-4 text-3xl leading-tight text-ink sm:text-[40px]">
              Har entry, apni jagah.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Udhaar aur payment ek hi list me. Har row ke saath baaki dikhta hai, isliye
              hisab kabhi ulta nahi hota. Galat entry ho jaye to delete karo, baaki khud
              theek ho jata hai.
            </p>
            <div className="mt-7 flex gap-8 border-t border-line pt-5 text-sm text-ink-soft">
              <div>
                <span className="display text-xl text-ink">2</span> entry types
              </div>
              <div>
                <span className="display text-xl text-ink">1</span> tap to add
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <div className="eyebrow">Recent activity · {data.shopName}</div>
                <span className="text-xs text-muted">Latest first</span>
              </div>
              <div className="divide-y divide-line">
                {data.recent.map((e, i) => {
                  const isUdhaar = e.type === "UDHAAR";
                  return (
                    <div
                      key={e.id}
                      className="row-enter flex items-center gap-3 px-5 py-3.5"
                      style={{ "--row-delay": `${200 + i * 60}ms` } as React.CSSProperties}
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                        {initials(e.customerName)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium text-ink">
                          {e.customerName}
                        </div>
                        <div className="text-xs text-muted">
                          {isUdhaar ? "Udhaar" : "Payment"} · {formatDateShort(e.date)}
                          {e.note ? ` · ${e.note}` : ""}
                        </div>
                      </div>
                      <div
                        className={`num shrink-0 text-sm font-semibold ${
                          isUdhaar ? "text-ink" : "text-accent"
                        }`}
                      >
                        {isUdhaar ? "+" : "−"}
                        {formatMoney(e.amount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </section>
      ) : null}

      {/* 02 Reminders */}
      {data ? (
        <section className="border-y border-line bg-card">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-16">
            <Reveal className="order-2 lg:order-1">
              <div className="card bg-paper/60 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="eyebrow">WhatsApp message</div>
                  <div className="flex items-center gap-1.5 text-xs text-muted">
                    <MessageCircle className="h-3.5 w-3.5" />
                    One tap
                  </div>
                </div>
                <div className="mt-4 rounded-xl rounded-tl-sm border border-line bg-card px-4 py-3.5 text-[15px] leading-relaxed text-ink">
                  {data.reminderText}
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-muted">
                  <span>{data.featured?.name ?? "Customer"}</span>
                  <span className="num">{data.featured ? formatPhone(data.featured.phone) : ""}</span>
                </div>
              </div>
            </Reveal>

            <Reveal className="order-1 lg:order-2" delay={80}>
              <div className="eyebrow text-accent">02 · Reminders</div>
              <h2 className="display mt-4 text-3xl leading-tight text-ink sm:text-[40px]">
                Yaad dilana, ek tap me.
              </h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
                Har customer ke liye WhatsApp khulta hai, pehle se likhe message ke saath —
                shop ka naam, customer ka naam aur baaki amount. Message Settings me
                apne shabdon me badlo.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 text-sm text-ink-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Reminder date set karo, overdue list khud dikh jayegi
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* 03 Reports */}
      {data ? (
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <div className="eyebrow text-accent">03 · Reports</div>
            <h2 className="display mt-4 text-3xl leading-tight text-ink sm:text-[40px]">
              Mahine ka hisab, ek nazar me.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
              Last six months ka udhaar aur payment, top customers by baaki, aur ek
              statement jo A4 par saaf print hota hai. CSV export bhi ready rehta hai.
            </p>
            <Link
              href="/signup"
              className="link mt-7 inline-flex text-sm font-medium text-accent"
            >
              Apna khata shuru karo
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <Reveal delay={100}>
            <div className="card p-5 sm:p-6">
              <div className="flex items-baseline justify-between">
                <div className="eyebrow">Last six months · {data.shopName}</div>
                <div className="text-xs text-muted">Udhaar vs payment</div>
              </div>
              <BarChart months={data.months} />
            </div>
          </Reveal>
        </section>
      ) : null}

      {/* Facts strip */}
      <section className="border-y border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {[
            ["Private", "Har shop ka data alag, password se protected"],
            ["Phone first", "Chhoti screen par bhi saaf, badi par aur behtar"],
            ["Statement", "A4 print aur CSV export, dono taiyar"],
            ["Install", "Phone ki home screen par app ki tarah"],
          ].map(([title, line], i) => (
            <Reveal key={title} delay={i * 70}>
              <div className="border-t border-ink/15 pt-4">
                <div className="display text-xl text-ink">{title}</div>
                <div className="mt-1.5 text-sm leading-relaxed text-muted">{line}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-6xl px-5 py-20 text-center sm:px-8 md:py-28">
        <Reveal>
          <div className="eyebrow text-accent">Dukaan Khata</div>
          <h2 className="display mx-auto mt-4 max-w-2xl text-3xl leading-tight text-ink sm:text-5xl">
            Aaj se khata saaf.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
            Do minute me account banao, customers add karo, aur pehla udhaar likho.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <Link href="/signup" className="btn-primary px-5 py-3">
              Create your khata
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/login" className="link text-sm font-medium text-ink-soft hover:text-ink">
              Sign in
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:px-8">
          <div className="flex items-center gap-3">
            <span className="display text-base text-ink">Dukaan Khata</span>
            <span className="hidden text-xs sm:inline">Udhaar ledger for small shops</span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/login" className="link hover:text-ink">
              Sign in
            </Link>
            <Link href="/signup" className="link hover:text-ink">
              Create khata
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
