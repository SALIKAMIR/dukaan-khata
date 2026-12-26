import { LogOut } from "lucide-react";
import type { ShopSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { initials } from "@/lib/format";
import NavLinks from "@/components/NavLinks";

export default function AppShell({
  shop,
  children,
}: {
  shop: ShopSession;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[232px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-card px-4 py-6 md:flex">
        <div className="px-3 text-lg font-semibold tracking-tight text-ink">
          Dukaan Khata
        </div>
        <div className="mt-8 flex-1">
          <NavLinks variant="sidebar" />
        </div>
        <div className="border-t border-line pt-4">
          <div className="flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
              {initials(shop.shopName)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-ink">{shop.shopName}</div>
              <div className="truncate text-xs text-muted">{shop.email}</div>
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-[18px] w-[18px]" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-card px-4 py-3 md:hidden">
        <div className="text-base font-semibold tracking-tight text-ink">Dukaan Khata</div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-paper hover:text-ink"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </form>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        <NavLinks variant="bottom" />
      </div>
    </div>
  );
}
