"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  LayoutDashboard,
  Package,
  ReceiptText,
  Settings,
  Users,
} from "lucide-react";

const mainLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/sales", label: "Sales", icon: ReceiptText },
  { href: "/products", label: "Products", icon: Package },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

const sidebarLinks = [
  ...mainLinks,
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function NavLinks({ variant }: { variant: "sidebar" | "bottom" }) {
  const pathname = usePathname();
  const links = variant === "bottom" ? mainLinks : sidebarLinks;
  const activeIndex = Math.max(
    0,
    links.findIndex((l) => pathname === l.href || pathname.startsWith(l.href + "/")),
  );

  if (variant === "bottom") {
    return (
      <nav className="relative grid grid-cols-5" aria-label="Main">
        <span
          aria-hidden
          className="absolute top-0 left-0 h-[2px] w-1/5 bg-accent transition-transform duration-300"
          style={{
            transform: `translateX(${activeIndex * 100}%)`,
            transitionTimingFunction: "var(--ease-out)",
          }}
        />
        {links.map((link, i) => {
          const active = i === activeIndex;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 py-2.5 text-[10.5px] font-medium transition-colors duration-200 ${
                active ? "text-accent" : "text-muted active:text-ink"
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.1 : 1.7} />
              {link.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="relative">
      <span
        aria-hidden
        className="nav-indicator absolute top-0 left-0 h-10 w-full rounded-lg bg-accent-soft transition-transform duration-300"
        style={{
          transform: `translateY(${activeIndex * 44}px)`,
          transitionTimingFunction: "var(--ease-out)",
        }}
      />
      <nav className="relative space-y-1" aria-label="Main">
        {links.map((link, i) => {
          const active = i === activeIndex;
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors duration-200 ${
                active ? "text-accent" : "text-ink-soft hover:text-ink"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.1 : 1.7} />
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
