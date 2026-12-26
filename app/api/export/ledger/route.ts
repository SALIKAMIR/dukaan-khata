import { getShop } from "@/lib/auth";
import { getAllEntriesForExport } from "@/lib/data";
import { toCsv } from "@/lib/csv";
import { todayStr } from "@/lib/format";

export async function GET() {
  const shop = await getShop();
  if (!shop) {
    return new Response("Unauthorized", { status: 401 });
  }

  const entries = await getAllEntriesForExport(shop.id);
  const sorted = [...entries].sort(
    (a, b) => a.date.localeCompare(b.date) || a.createdAt.getTime() - b.createdAt.getTime(),
  );

  const csv = toCsv(
    ["Date", "Customer", "Phone", "Type", "Amount", "Note"],
    sorted.map((e) => [
      e.date,
      e.customer.name,
      e.customer.phone,
      e.type === "UDHAAR" ? "Udhaar" : "Payment",
      e.amount,
      e.note,
    ]),
  );

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dukaan-khata-ledger-${todayStr()}.csv"`,
    },
  });
}
