import { requireShop } from "@/lib/auth";
import AppShell from "@/components/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const shop = await requireShop();
  return <AppShell shop={shop}>{children}</AppShell>;
}
