import { requireShop } from "@/lib/auth";
import SettingsForm from "@/components/settings/SettingsForm";

export const metadata = { title: "Settings · Dukaan Khata" };

export default async function SettingsPage() {
  const shop = await requireShop();

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-xl font-semibold tracking-tight text-ink">Settings</h1>
      <div className="card mt-5 p-5 md:p-6">
        <SettingsForm
          shopName={shop.shopName}
          phone={shop.phone}
          reminderMessage={shop.reminderMessage}
        />
      </div>
      <div className="card mt-4 p-5">
        <div className="text-sm font-medium text-ink">Account</div>
        <div className="mt-1 text-sm text-muted">{shop.email}</div>
      </div>
    </div>
  );
}
