import { requireShop } from "@/lib/auth";
import { getCustomersWithBalance } from "@/lib/data";
import { getProducts } from "@/lib/products";
import { getNextBillNo } from "@/lib/sales";
import { todayStr } from "@/lib/format";
import NewSaleView from "@/components/sales/NewSaleView";

export const metadata = { title: "New sale · Dukaan Khata" };

export default async function NewSalePage() {
  const shop = await requireShop();
  const [products, customers, nextBillNo] = await Promise.all([
    getProducts(shop.id),
    getCustomersWithBalance(shop.id),
    getNextBillNo(shop.id),
  ]);

  return (
    <NewSaleView
      products={products}
      customers={customers}
      nextBillNo={nextBillNo}
      today={todayStr()}
    />
  );
}
