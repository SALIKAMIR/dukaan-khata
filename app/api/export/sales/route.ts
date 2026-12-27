import { getShop } from "@/lib/auth";
import { db } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import { todayStr } from "@/lib/format";
import { billNoText } from "@/lib/sales";
import { qtyText } from "@/lib/stock";

export async function GET() {
  const shop = await getShop();
  if (!shop) {
    return new Response("Unauthorized", { status: 401 });
  }

  const sales = await db.sale.findMany({
    where: { shopId: shop.id },
    orderBy: [{ date: "asc" }, { billNo: "asc" }],
    include: {
      items: { orderBy: { id: "asc" } },
      customer: { select: { name: true, phone: true } },
    },
  });

  const csv = toCsv(
    [
      "Bill No",
      "Date",
      "Customer",
      "Phone",
      "Payment Mode",
      "Status",
      "Items",
      "Subtotal",
      "Discount",
      "Total",
      "Profit",
    ],
    sales.map((s) => {
      const cost = s.items.reduce((sum, i) => sum + (i.qtyMilli * i.costPrice) / 1000, 0);
      return [
        billNoText(s.billNo),
        s.date,
        s.customer?.name ?? s.customerName ?? "Walk-in",
        s.customer?.phone ?? "",
        s.paymentMode === "UDHAAR" ? "Udhaar" : s.paymentMode === "CASH" ? "Cash" : "UPI",
        s.status === "RETURNED" ? "Returned" : "Completed",
        s.items
          .map((i) => `${i.name} ${qtyText(i.qtyMilli)} ${i.unit.toLowerCase()}`)
          .join("; "),
        s.subTotal,
        s.discount,
        s.total,
        s.status === "RETURNED" ? 0 : Math.round(s.total - cost),
      ];
    }),
  );

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dukaan-khata-sales-${todayStr()}.csv"`,
    },
  });
}
