import type { SaleDetail } from "@/lib/sales";
import { billNoText, paymentLabel } from "@/lib/sales";
import { formatDateTime, formatMoney, formatPhone } from "@/lib/format";
import { formatQty } from "@/lib/stock";

export type BillShop = {
  shopName: string;
  address: string | null;
  phone: string;
  billFooter: string;
};

export default function BillPaper({ shop, sale }: { shop: BillShop; sale: SaleDetail }) {
  const returned = sale.status === "RETURNED";
  const stampText = returned
    ? "RETURNED"
    : sale.paymentMode === "UDHAAR"
      ? "UDHAAR"
      : "PAID";
  const stampKind = returned ? "returned" : sale.paymentMode === "UDHAAR" ? "udhaar" : "paid";

  return (
    <article className="bill-paper relative mx-auto w-full max-w-[430px] rounded-lg border border-line bg-white px-5 py-6 sm:px-7 sm:py-7">
      <span className="bill-stamp" data-kind={stampKind} aria-hidden>
        {stampText}
      </span>

      <header className="text-center">
        <div className="display text-[22px] leading-tight text-ink">{shop.shopName}</div>
        {shop.address ? (
          <div className="mt-1.5 text-xs leading-relaxed text-muted">{shop.address}</div>
        ) : null}
        {shop.phone ? <div className="num mt-0.5 text-xs text-muted">{formatPhone(shop.phone)}</div> : null}
      </header>

      <div className="mt-4 flex items-center justify-between gap-3 border-y border-dashed border-line-strong py-2">
        <span className="num text-xs font-semibold tracking-wide text-ink">
          BILL {billNoText(sale.billNo)}
        </span>
        <span className="num text-xs text-ink-soft">{formatDateTime(sale.createdAt)}</span>
      </div>

      {sale.customerName ? (
        <div className="mt-2.5 text-xs text-ink-soft">
          Customer: <span className="font-medium text-ink">{sale.customerName}</span>
          {sale.customerPhone ? (
            <span className="num"> · {formatPhone(sale.customerPhone)}</span>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3 space-y-2">
        {sale.items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-3 text-[13px]">
            <div className="min-w-0">
              <div className="font-medium text-ink">{item.name}</div>
              <div className="num mt-0.5 text-xs text-muted">
                {formatQty(item.qtyMilli, item.unit)} × {formatMoney(item.rate)}
              </div>
            </div>
            <div className="num shrink-0 pt-0.5 text-ink">{formatMoney(item.lineTotal)}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 space-y-1 border-t border-dashed border-line-strong pt-2.5 text-[13px]">
        {sale.discount > 0 ? (
          <>
            <div className="flex justify-between text-ink-soft">
              <span>Subtotal</span>
              <span className="num">{formatMoney(sale.subTotal)}</span>
            </div>
            <div className="flex justify-between text-ink-soft">
              <span>Discount</span>
              <span className="num">−{formatMoney(sale.discount)}</span>
            </div>
          </>
        ) : null}
        <div className="flex items-baseline justify-between pt-0.5">
          <span className="text-sm font-semibold text-ink">Total</span>
          <span className="num display text-xl leading-none text-ink">
            {formatMoney(sale.total)}
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-ink-soft">
        <span>
          Payment: <span className="font-medium text-ink">{paymentLabel(sale.paymentMode)}</span>
        </span>
        {returned && sale.returnedAt ? (
          <span className="num">Returned {formatDateTime(sale.returnedAt)}</span>
        ) : null}
      </div>
      {sale.note ? <div className="mt-1 text-xs text-muted">{sale.note}</div> : null}

      <footer className="mt-6 border-t border-dashed border-line-strong pt-3 text-center text-xs text-muted">
        {shop.billFooter}
      </footer>
    </article>
  );
}
