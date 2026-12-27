import { normalizePhone, formatDate, formatMoney } from "@/lib/format";
import { formatQty } from "@/lib/stock";
import { billNoText, paymentLabel, type SaleDetail } from "@/lib/sales";

export function buildReminderMessage(
  template: string,
  data: { shop: string; customer: string; amount: number | string },
): string {
  return template
    .replaceAll("{shop}", data.shop)
    .replaceAll("{customer}", data.customer)
    .replaceAll("{amount}", String(data.amount));
}

export function whatsappUrl(phone: string, message: string): string {
  const digits = normalizePhone(phone);
  return `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`;
}

/** Ready WhatsApp message with the bill summary. */
export function buildBillMessage(
  shop: { shopName: string; billFooter: string },
  sale: SaleDetail,
): string {
  const lines: string[] = [
    `*${shop.shopName}*`,
    `Bill ${billNoText(sale.billNo)} · ${formatDate(sale.date)}`,
    "",
    ...sale.items.map(
      (i) =>
        `${i.name} — ${formatQty(i.qtyMilli, i.unit)} × ${formatMoney(i.rate)} = ${formatMoney(i.lineTotal)}`,
    ),
    "",
  ];
  if (sale.discount > 0) {
    lines.push(`Subtotal: ${formatMoney(sale.subTotal)}`);
    lines.push(`Discount: −${formatMoney(sale.discount)}`);
  }
  lines.push(`*Total: ${formatMoney(sale.total)}*`);
  lines.push(`Payment: ${paymentLabel(sale.paymentMode)}`);
  if (sale.status === "RETURNED") lines.push("Status: Returned");
  if (shop.billFooter) lines.push("", shop.billFooter);
  return lines.join("\n");
}
