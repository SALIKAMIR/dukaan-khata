import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getSale } from "@/lib/sales";
import { buildBillMessage, whatsappUrl } from "@/lib/whatsapp";
import BillPaper from "@/components/sales/BillPaper";
import PrintButton from "@/components/PrintButton";

export const metadata = { title: "Bill · Dukaan Khata" };

export default async function BillPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const shop = await requireShop();
  const sale = await getSale(shop.id, id);
  if (!sale) notFound();

  const shopInfo = {
    shopName: shop.shopName,
    address: shop.address,
    phone: shop.phone,
    billFooter: shop.billFooter,
  };
  const waHref = sale.customerPhone
    ? whatsappUrl(sale.customerPhone, buildBillMessage(shopInfo, sale))
    : null;

  return (
    <div className="min-h-screen bg-paper print:bg-white">
      <div className="no-print sticky top-0 z-10 border-b border-line bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href={`/sales/${sale.id}`}
            className="link text-sm font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div className="flex items-center gap-2">
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary btn-sm"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp bill
              </a>
            ) : null}
            <PrintButton />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10 print:max-w-none print:p-0">
        <div className="print-doc mx-auto w-full max-w-[430px]">
          <BillPaper shop={shopInfo} sale={sale} />
        </div>
      </div>
    </div>
  );
}
