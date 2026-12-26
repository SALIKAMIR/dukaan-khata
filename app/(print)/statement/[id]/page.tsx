import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireShop } from "@/lib/auth";
import { getLedger } from "@/lib/data";
import { formatDate, formatMoney, formatPhone, todayStr } from "@/lib/format";
import PrintButton from "@/components/PrintButton";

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

  return (
    <div className="min-h-screen bg-paper print:bg-white">
      <div className="no-print sticky top-0 z-10 border-b border-line bg-card">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link
            href={`/customers/${customer.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <PrintButton />
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-6 print:max-w-none print:p-0">
        <div className="rounded-xl border border-line bg-card p-6 sm:p-8 print:rounded-none print:border-0 print:p-0">
          <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
            <div>
              <div className="text-xl font-semibold tracking-tight text-ink">{shop.shopName}</div>
              <div className="mt-1 text-sm text-muted">
                {shop.ownerName} · {formatPhone(shop.phone)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold text-ink">Statement</div>
              <div className="mt-1 text-xs text-muted">As on {formatDate(today)}</div>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4 py-5">
            <div>
              <div className="text-xs font-medium text-muted">Customer</div>
              <div className="mt-1 text-base font-semibold text-ink">{customer.name}</div>
              <div className="mt-0.5 text-sm text-muted">{formatPhone(customer.phone)}</div>
              {customer.address ? (
                <div className="mt-0.5 text-sm text-ink-soft">{customer.address}</div>
              ) : null}
            </div>
            <div className="text-right">
              <div className="text-xs font-medium text-muted">Total baaki</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums text-ink">
                {formatMoney(customer.balance)}
              </div>
            </div>
          </div>

          {chronological.length === 0 ? (
            <div className="border-t border-line py-10 text-center text-sm text-ink-soft">
              No entries yet.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-line text-left text-xs text-muted">
                  <th className="py-2.5 pr-2 font-medium">Date</th>
                  <th className="py-2.5 pr-2 font-medium">Details</th>
                  <th className="py-2.5 pr-2 text-right font-medium">Udhaar</th>
                  <th className="py-2.5 pr-2 text-right font-medium">Payment</th>
                  <th className="py-2.5 text-right font-medium">Baaki</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {chronological.map((e) => {
                  const isUdhaar = e.type === "UDHAAR";
                  return (
                    <tr key={e.id} className="align-top">
                      <td className="py-2.5 pr-2 whitespace-nowrap text-ink-soft">
                        {formatDate(e.date)}
                      </td>
                      <td className="py-2.5 pr-2 text-ink-soft">
                        {isUdhaar ? "Udhaar" : "Payment"}
                        {e.note ? ` · ${e.note}` : ""}
                      </td>
                      <td className="py-2.5 pr-2 text-right tabular-nums whitespace-nowrap text-ink">
                        {isUdhaar ? formatMoney(e.amount) : ""}
                      </td>
                      <td className="py-2.5 pr-2 text-right tabular-nums whitespace-nowrap text-ink">
                        {isUdhaar ? "" : formatMoney(e.amount)}
                      </td>
                      <td className="py-2.5 text-right tabular-nums whitespace-nowrap font-medium text-ink">
                        {formatMoney(e.runningBalance)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-line">
                  <td colSpan={2} className="py-3 text-sm font-semibold text-ink">
                    Total
                  </td>
                  <td className="py-3 pr-2 text-right text-sm font-semibold tabular-nums whitespace-nowrap text-ink">
                    {formatMoney(customer.totalUdhaar)}
                  </td>
                  <td className="py-3 pr-2 text-right text-sm font-semibold tabular-nums whitespace-nowrap text-ink">
                    {formatMoney(customer.totalPaid)}
                  </td>
                  <td className="py-3 text-right text-sm font-semibold tabular-nums whitespace-nowrap text-ink">
                    {formatMoney(customer.balance)}
                  </td>
                </tr>
              </tfoot>
            </table>
          )}

          <div className="mt-8 flex items-end justify-between gap-6 text-xs text-muted">
            <div>Generated by Dukaan Khata</div>
            <div className="border-t border-line-strong pt-1.5 text-center">
              Signature
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
