import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getLedger } from "@/lib/data";
import { formatDate, formatMoney, formatPhone, todayStr } from "@/lib/format";
import PrintButton from "@/components/PrintButton";
import CountUp from "@/components/motion/CountUp";
import StatementStamp from "@/components/StatementStamp";

export const metadata = { title: "Statement · Dukaan Khata" };

export default async function StatementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const shop = await requireShop();
  const data = await getLedger(shop.id, id);
  if (!data) notFound();

  const { customer, entries } = data;
  const chronological = [...entries].reverse();
  const today = todayStr();
  const paid = customer.balance <= 0;

  return (
    <div className="min-h-screen bg-paper print:bg-white">
      <div className="no-print sticky top-0 z-10 border-b border-line bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href={`/customers/${customer.id}`}
            className="link text-sm font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <PrintButton />
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10 print:max-w-none print:p-0">
        <div className="print-doc rounded-xl border border-line bg-card p-6 sm:p-10">
          <div className="flex items-start justify-between gap-6 border-b border-ink/80 pb-5">
            <div>
              <div className="display text-[26px] leading-none text-ink">{shop.shopName}</div>
              <div className="mt-2 text-sm text-muted">
                {shop.ownerName} · <span className="num">{formatPhone(shop.phone)}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="eyebrow">Statement</div>
              <div className="num mt-2 text-xs text-muted">As on {formatDate(today)}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-6 py-6">
            <div>
              <div className="eyebrow text-[10px]">Customer</div>
              <div className="display mt-2 text-xl leading-none text-ink">{customer.name}</div>
              <div className="num mt-2 text-sm text-muted">{formatPhone(customer.phone)}</div>
              {customer.address ? (
                <div className="mt-1 text-sm text-ink-soft">{customer.address}</div>
              ) : null}
            </div>
            <div className="flex flex-col items-end text-right">
              <div className="eyebrow text-[10px]">Total baaki</div>
              <div className="display num mt-2 text-[30px] leading-none text-ink">
                <CountUp value={customer.balance} money />
              </div>
              <div className="mt-2 mr-1">
                <StatementStamp paid={paid} />
              </div>
            </div>
          </div>

          {chronological.length === 0 ? (
            <div className="border-t border-line py-12 text-center text-sm text-ink-soft">
              No entries yet.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-ink/25 text-left">
                  <th className="eyebrow py-2.5 pr-2 text-[10px]">Date</th>
                  <th className="eyebrow py-2.5 pr-2 text-[10px]">Details</th>
                  <th className="eyebrow py-2.5 pr-2 text-right text-[10px]">Udhaar</th>
                  <th className="eyebrow py-2.5 pr-2 text-right text-[10px]">Payment</th>
                  <th className="eyebrow py-2.5 text-right text-[10px]">Baaki</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {chronological.map((e) => {
                  const isUdhaar = e.type === "UDHAAR";
                  return (
                    <tr key={e.id} className="align-top">
                      <td className="num py-2.5 pr-2 whitespace-nowrap text-ink-soft">
                        {formatDate(e.date)}
                      </td>
                      <td className="py-2.5 pr-2 text-ink-soft">
                        {isUdhaar ? "Udhaar" : "Payment"}
                        {e.note ? ` · ${e.note}` : ""}
                      </td>
                      <td className="num py-2.5 pr-2 text-right whitespace-nowrap text-ink">
                        {isUdhaar ? formatMoney(e.amount) : ""}
                      </td>
                      <td className="num py-2.5 pr-2 text-right whitespace-nowrap text-ink">
                        {isUdhaar ? "" : formatMoney(e.amount)}
                      </td>
                      <td className="num py-2.5 text-right font-medium whitespace-nowrap text-ink">
                        {formatMoney(e.runningBalance)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink/80">
                  <td colSpan={2} className="py-3 text-sm font-semibold text-ink">
                    Total
                  </td>
                  <td className="num py-3 pr-2 text-right text-sm font-semibold whitespace-nowrap text-ink">
                    {formatMoney(customer.totalUdhaar)}
                  </td>
                  <td className="num py-3 pr-2 text-right text-sm font-semibold whitespace-nowrap text-ink">
                    {formatMoney(customer.totalPaid)}
                  </td>
                  <td className="num py-3 text-right text-sm font-semibold whitespace-nowrap text-ink">
                    <CountUp value={customer.balance} money duration={900} delay={150} />
                  </td>
                </tr>
              </tfoot>
            </table>
          )}

          <div className="mt-12 flex items-end justify-between gap-6 text-xs text-muted">
            <div>Generated by Dukaan Khata</div>
            <div className="border-t border-ink/40 pt-1.5 text-center">Signature</div>
          </div>
        </div>
      </div>
    </div>
  );
}
