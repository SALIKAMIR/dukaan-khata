import { requireShop } from "@/lib/auth";
import { getProducts } from "@/lib/products";
import { todayStr } from "@/lib/format";
import ProductsView from "@/components/ProductsView";

export const metadata = { title: "Products · Dukaan Khata" };

export default async function ProductsPage() {
  const shop = await requireShop();
  const products = await getProducts(shop.id);

  return (
    <ProductsView products={products} shopLimit={shop.lowStockLimit} today={todayStr()} />
  );
}
