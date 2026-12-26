import { getShop } from "@/lib/auth";
import { getCustomersWithBalance } from "@/lib/data";
import { toCsv } from "@/lib/csv";
import { todayStr } from "@/lib/format";

export async function GET() {
  const shop = await getShop();
  if (!shop) {
    return new Response("Unauthorized", { status: 401 });
  }

  const customers = await getCustomersWithBalance(shop.id);
  const sorted = [...customers].sort((a, b) => a.name.localeCompare(b.name));

  const csv = toCsv(
    ["Name", "Phone", "Address", "Note", "Total Udhaar", "Total Payment", "Baaki", "Reminder Date"],
    sorted.map((c) => [
      c.name,
      c.phone,
      c.address,
      c.note,
      c.totalUdhaar,
      c.totalPaid,
      c.balance,
      c.reminderDate,
    ]),
  );

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dukaan-khata-customers-${todayStr()}.csv"`,
    },
  });
}
