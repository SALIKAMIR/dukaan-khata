import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { buildBillMessage, whatsappUrl } from "@/lib/whatsapp";
import { getSaleHasLaterPayment, getSale } from "@/lib/sales";
import { formatDate, formatDateTime } from "@/lib/format";
import { billNoText } from "@/lib/sales";
import BillPaper from "@/components/sales/BillPaper";
import SaleActions from "@/components/sales/SaleActions";

export const metadata = { title: "Bill · Dukaan Khata" };

export default async function SalePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shop = await requireShop();
  const sale = await getSale(shop.id, id);
  if (!sale) notFound();

  const onKhata = sale.paymentMode === "UDHAAR" && !!sale.khataEntryId;
  const hasLaterPayment = onKhata ? await getSaleHasLaterPayment(shop.id, sale.id) : false;
  const time = formatDateTime(sale.createdAt).split(", ")[1] ?? "";
  const shopInfo = {
    shopName: shop.shopName,
    address: shop.address,
    phone: shop.phone,
    billFooter: shop.billFooter,
  };
  const whatsappHref = sale.customerPhone
    ? whatsappUrl(sale.customerPhone, buildBillMessage(shopInfo, sale))
    : null;

  return (
    <div>
      <Link href="/sales" className="link text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        Sales
      </Link>

      <div className="mt-4">
        <div className="eyebrow">Bill {billNoText(sale.billNo)}</div>
        <h1 className="display mt-2 text-[28px] leading-none text-ink">
          {sale.customerName ?? "Walk-in sale"}
        </h1>
        <div className="num mt-2 text-sm text-muted">
          {formatDate(sale.date)}
          {time ? ` · ${time}` : ""}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start">
        <BillPaper shop={shopInfo} sale={sale} />

        <div className="space-y-4 lg:sticky lg:top-6">
          <SaleActions
            saleId={sale.id}
            status={sale.status}
            onKhata={onKhata}
            hasLaterPayment={hasLaterPayment}
            whatsappHref={whatsappHref}
          />

          {onKhata && sale.customerId ? (
            <div className="card p-4 sm:p-5">
              <h2 className="eyebrow text-ink">Khata</h2>
              <p className="mt-3 text-sm text-ink-soft">
                Added to{" "}
                <Link
                  href={`/customers/${sale.customerId}`}
                  className="link font-medium text-accent"
                >
                  {sale.customerName ?? "customer"}
                </Link>
                &apos;s khata as udhaar.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
