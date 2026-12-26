import { normalizePhone } from "@/lib/format";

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
