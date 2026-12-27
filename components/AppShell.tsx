import { LogOut } from "lucide-react";
import type { ShopSession } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { initials } from "@/lib/format";
import NavLinks from "@/components/NavLinks";
import MobileTopBar from "@/components/MobileTopBar";
import BrandMark from "@/components/BrandMark";

export default function AppShell({
  shop,
  children,
}: {
  shop: ShopSession;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[236px_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-card px-4 py-7 md:flex">
        <div className="flex items-center gap-3 px-2">
          <BrandMark size={40} label={initials(shop.shopName)} />
          <div className="min-w-0">
            <div
              className="ink-reveal display truncate text-[17px] leading-tight text-ink"
              title={shop.shopName}
            >
              {shop.shopName}
            </div>
            <div className="eyebrow mt-1 text-[9.5px]">Dukaan Khata</div>
          </div>
        </div>

        <div className="mt-9 flex-1">
          <NavLinks variant="sidebar" />
        </div>

        <div className="border-t border-line pt-4">
          <div className="flex items-center gap-3 px-1">
            <div className="min-w-0 flex-1 px-2">
              <div className="eyebrow text-[9.5px]">Signed in as</div>
              <div className="mt-1 truncate text-xs text-muted">{shop.email}</div>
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

      <MobileTopBar shopName={shop.shopName} />

      <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-28 md:px-10 md:py-10 md:pb-12">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        <NavLinks variant="bottom" />
      </div>
    </div>
  );
}
