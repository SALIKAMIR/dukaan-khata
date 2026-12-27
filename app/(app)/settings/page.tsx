import { requireShop } from "@/lib/auth";
import SettingsForm from "@/components/settings/SettingsForm";

export const metadata = { title: "Settings · Dukaan Khata" };

export default async function SettingsPage() {
  const shop = await requireShop();

  return (
    <div className="mx-auto max-w-xl">
      <div className="eyebrow">Shop</div>
      <h1 className="display mt-2 text-[28px] leading-none text-ink">Settings</h1>

      <div className="card mt-6 p-5 sm:p-6">
        <SettingsForm
          shopName={shop.shopName}
          phone={shop.phone}
          reminderMessage={shop.reminderMessage}
          address={shop.address ?? ""}
          billFooter={shop.billFooter}
          lowStockLimit={shop.lowStockLimit}
        />
      </div>

      <div className="card mt-4 flex items-center justify-between gap-4 p-5">
        <div>
          <div className="eyebrow text-[10px]">Signed in as</div>
          <div className="mt-1.5 text-sm text-ink">{shop.email}</div>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-xs font-semibold text-accent">
          {shop.shopName.slice(0, 2).toUpperCase()}
        </div>
      </div>
    </div>
  );
}
