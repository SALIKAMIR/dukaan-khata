import { getShop } from "@/lib/auth";
import { db } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import { todayStr } from "@/lib/format";
import { qtyText, stockStatusText } from "@/lib/stock";

export async function GET() {
  const shop = await getShop();
  if (!shop) {
    return new Response("Unauthorized", { status: 401 });
  }

  const products = await db.product.findMany({
    where: { shopId: shop.id },
    orderBy: [{ archived: "asc" }, { name: "asc" }],
  });

  const csv = toCsv(
    ["Name", "Category", "Unit", "Price", "Cost Price", "Stock", "Low Stock Limit", "SKU", "Status"],
    products.map((p) => {
      const limit = p.lowStockLimit ?? shop.lowStockLimit;
      return [
        p.name,
        p.category ?? "",
        p.unit,
        p.price,
        p.costPrice,
        qtyText(p.stockMilli),
        limit,
        p.sku ?? "",
        p.archived ? "Archived" : stockStatusText(p, shop.lowStockLimit),
      ];
    }),
  );

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dukaan-khata-products-${todayStr()}.csv"`,
    },
  });
}
