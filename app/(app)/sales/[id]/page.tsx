import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getSale } from "@/lib/sales";
import { formatDateTime, formatMoney } from "@/lib/format";
import { formatQty } from "@/lib/stock";
import { billNoText, paymentLabel } from "@/lib/sales";

export const metadata = { title: "Sale · Dukaan Khata" };

export default async function SalePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shop = await requireShop();
  const sale = await getSale(shop.id, id);
  if (!sale) notFound();

  return (
    <div>
      <Link href="/sales" className="link text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        Sales
      </Link>
      <div className="card mt-4 p-5 sm:p-6">
        <div className="eyebrow">Bill {billNoText(sale.billNo)}</div>
        <h1 className="display mt-2 text-2xl text-ink">
          {sale.customerName ?? "Walk-in sale"}
        </h1>
        <div className="mt-1 text-sm text-muted">{formatDateTime(sale.createdAt)}</div>
        <div className="mt-5 divide-y divide-line border-t border-line">
          {sale.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-2.5 text-sm">
              <span className="text-ink">
                {item.name} · {formatQty(item.qtyMilli, item.unit)}
              </span>
              <span className="num font-medium text-ink">{formatMoney(item.lineTotal)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="eyebrow">{paymentLabel(sale.paymentMode)}</span>
          <span className="display num text-2xl text-accent">{formatMoney(sale.total)}</span>
        </div>
      </div>
    </div>
  );
}
