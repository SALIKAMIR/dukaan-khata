"use client";

import { useEffect, useState } from "react";
import BrandMark from "@/components/BrandMark";

/**
 * First-visit opening on the landing page: the khata cover draws its mark,
 * then slides open like a booklet and the hero starts. Skipped on any click or
 * key press, shown once per session, and never shown with reduced motion.
 * The inline script in the landing page adds `dk-open` on <html> before paint,
 * so returning visitors never see a flash of the cover.
 */
export default function OpeningCurtain() {
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("dk-open")) {
      setGone(true);
      return;
    }

    try {
      sessionStorage.setItem("dk_opened", "1");
    } catch {
      /* private mode: the opening simply plays again */
    }

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      root.classList.remove("dk-open");
      window.dispatchEvent(new Event("dk:opened"));
      setGone(true);
    };

    const openTimer = window.setTimeout(() => setOpen(true), 900);
    const endTimer = window.setTimeout(finish, 1450);

    const skip = () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(endTimer);
      finish();
    };

    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(endTimer);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  if (gone) return null;

  return (
    <div className={`dk-opening ${open ? "is-open" : ""}`} aria-hidden="true">
      <div className="dk-opening__half dk-opening__half--left" />
      <div className="dk-opening__half dk-opening__half--right" />
      <div className="dk-opening__mark">
        <BrandMark size={96} label="DK" />
        <div className="dk-opening__name display">Dukaan Khata</div>
        <div className="eyebrow">Udhaar ledger for small shops</div>
      </div>
    </div>
  );
}
