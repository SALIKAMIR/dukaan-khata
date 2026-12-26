import { requireShop } from "@/lib/auth";
import { getCustomersWithBalance } from "@/lib/data";
import { todayStr } from "@/lib/format";
import CustomersView from "@/components/CustomersView";

export const metadata = { title: "Customers · Dukaan Khata" };

export default async function CustomersPage() {
  const shop = await requireShop();
  const customers = await getCustomersWithBalance(shop.id);

  return <CustomersView customers={customers} today={todayStr()} />;
}
