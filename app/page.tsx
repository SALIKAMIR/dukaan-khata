import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ArrowUpRight, MessageCircle } from "lucide-react";
import { getShop } from "@/lib/auth";
import { getLandingData } from "@/lib/data";
import { formatPhone } from "@/lib/format";
import Reveal from "@/components/motion/Reveal";
import CountUp from "@/components/motion/CountUp";
import BarChart from "@/components/charts/BarChart";
import BrandMark from "@/components/BrandMark";
import OpeningCurtain from "@/components/landing/OpeningCurtain";
import HeroLedger from "@/components/landing/HeroLedger";
import RuledLedger from "@/components/landing/RuledLedger";
import PageTurn from "@/components/landing/PageTurn";
import PinnedSteps from "@/components/landing/PinnedSteps";
import InkBand from "@/components/landing/InkBand";

export default async function HomePage() {
  const shop = await getShop();
  if (shop) redirect("/dashboard");
  const data = await getLandingData();

  return (
    <div>
      <OpeningCurtain />
      <script
        dangerouslySetInnerHTML={{
          __html:
            "(function(){try{if(!sessionStorage.getItem('dk_opened')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('dk-open')}}catch(e){}})();",
        }}
      />

      {/* Top bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5" aria-label="Dukaan Khata home">
          <BrandMark size={30} />
          <span className="display text-[17px] whitespace-nowrap text-ink sm:text-lg">
            Dukaan Khata
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <Link href="/login" className="link text-[13px] font-medium whitespace-nowrap text-ink-soft hover:text-ink sm:text-sm">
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
          <div className="anim-rise hero-rise eyebrow text-accent">
            Udhaar ledger for small shops
          </div>
          <h1
            className="anim-rise hero-rise display mt-5 text-[40px] leading-[1.02] text-ink sm:text-5xl lg:text-[58px]"
            style={{ "--delay": "70ms" } as React.CSSProperties}
          >
            Udhaar ka hisab, saaf aur seedha.
          </h1>
          <svg
            className="anim-rise hero-rise mt-4 h-3 w-44 text-accent"
            viewBox="0 0 180 12"
            fill="none"
            aria-hidden="true"
            style={{ "--delay": "110ms" } as React.CSSProperties}
          >
            <path
              className="hand-draw"
              pathLength={1}
              style={{ "--d": "1200ms" } as React.CSSProperties}
              d="M3 8c30-5 62-6 92-4 30 2 56 1 82-3"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
          <p
            className="anim-rise hero-rise mt-5 max-w-md text-[16px] leading-relaxed text-ink-soft"
            style={{ "--delay": "140ms" } as React.CSSProperties}
          >
            Ek page par har customer ka udhaar aur payment. Baaki turant dikhta hai,
            reminder WhatsApp par ek tap me jata hai, aur mahine ka hisab ek nazar me.
          </p>
          <div
            className="anim-rise hero-rise mt-8 flex items-center gap-6"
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

        {data?.featured ? (
          <HeroLedger
            name={data.featured.name}
            phone={data.featured.phone}
            balance={data.featured.balance}
            entries={data.featured.entries}
            shopName={data.shopName}
            series={data.balance}
          />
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

      {/* 01 Ledger: ruled khata page */}
      {data?.featured && data.featured.preview.length > 0 ? (
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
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
              <div>
                <span className="display text-xl text-ink">6</span> months of history
              </div>
            </div>
          </Reveal>

          <RuledLedger rows={data.featured.preview} shopName={data.shopName} />
        </section>
      ) : null}

      {/* 02 Reminders: turns flat from the spine like the next khata page */}
      {data ? (
        <PageTurn>
          <section className="border-y border-line bg-card">
            <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 pl-8 sm:px-8 sm:pl-10 lg:grid-cols-2 lg:gap-16">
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
                    <span className="num">
                      {data.featured ? formatPhone(data.featured.phone) : ""}
                    </span>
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
        </PageTurn>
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
            <Link href="/signup" className="link mt-7 inline-flex text-sm font-medium text-accent">
              Apna khata shuru karo
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Reveal>

          <Reveal delay={100}>
            <div className="card p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <div className="eyebrow">Last six months · {data.shopName}</div>
                <div className="text-xs whitespace-nowrap text-muted">Udhaar vs payment</div>
              </div>
              <BarChart months={data.months} />
            </div>
          </Reveal>
        </section>
      ) : null}

      {/* Three steps: each sticks and the next slides over it */}
      <PinnedSteps />

      {/* Ink band: the statement number */}
      {data ? (
        <InkBand value={data.collectedThisMonth} shopName={data.shopName} />
      ) : null}

      {/* Facts strip */}
      <section className="border-b border-line">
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
          <div className="flex justify-center">
            <BrandMark size={64} label="DK" />
          </div>
          <div className="eyebrow mt-5 text-accent">Dukaan Khata</div>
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
          <div className="flex items-center gap-2.5">
            <BrandMark size={24} label="DK" />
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
