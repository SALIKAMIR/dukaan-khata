import { requireShop } from "@/lib/auth";
import { getSales } from "@/lib/sales";
import SalesView from "@/components/sales/SalesView";

export const metadata = { title: "Sales · Dukaan Khata" };

export default async function SalesPage() {
  const shop = await requireShop();
  const sales = await getSales(shop.id);
  return <SalesView sales={sales} />;
}
