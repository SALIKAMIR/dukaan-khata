"use client";

import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { initials } from "@/lib/format";
import BrandMark from "@/components/BrandMark";

export default function MobileTopBar({ shopName }: { shopName: string }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        raf = 0;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-20 border-b bg-card transition-[padding,border-color,background-color] duration-200 md:hidden ${
        scrolled ? "border-line py-2.5" : "border-transparent py-3.5"
      }`}
    >
      <div className="flex items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark size={30} label={initials(shopName)} />
          <div className="ink-reveal display truncate text-[17px] leading-none text-ink">
            {shopName}
          </div>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </form>
      </div>
    </header>
  );
}
