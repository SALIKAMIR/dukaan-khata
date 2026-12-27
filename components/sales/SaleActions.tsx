"use client";

import { useActionState } from "react";
import Link from "next/link";
import { MessageCircle, Printer, RotateCcw, Trash2 } from "lucide-react";
import {
  deleteSaleAction,
  returnSaleAction,
  type SaleActionState,
} from "@/lib/actions/sales";

const initial: SaleActionState = {};

export default function SaleActions({
  saleId,
  status,
  onKhata,
  hasLaterPayment,
  whatsappHref,
}: {
  saleId: string;
  status: string;
  onKhata: boolean;
  hasLaterPayment: boolean;
  whatsappHref: string | null;
}) {
  const [deleteState, deleteAction, deleting] = useActionState(
    deleteSaleAction.bind(null, saleId),
    initial,
  );
  const [returnState, returnAction, returning] = useActionState(
    returnSaleAction.bind(null, saleId),
    initial,
  );

  const blocked = onKhata && hasLaterPayment;

  return (
    <div className="card p-4 sm:p-5">
      <h2 className="eyebrow text-ink">Bill</h2>
      <div className="mt-4 space-y-2">
        <Link href={`/sales/${saleId}/bill`} className="btn-secondary w-full">
          <Printer className="h-4 w-4" />
          Print bill
        </Link>
        {whatsappHref ? (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary w-full"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp bill
          </a>
        ) : null}
      </div>
      {status === "RETURNED" ? (
        <p className="mt-3 border-t border-line pt-3 text-sm text-ink-soft">
          This bill is returned. Stock is back and it is not counted in sales.
        </p>
      ) : (
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          {blocked ? (
            <p className="rounded-lg bg-paper px-3 py-2 text-sm text-ink-soft">
              A payment was recorded after this udhaar bill. It cannot be returned or deleted.
            </p>
          ) : null}
          <form
            action={returnAction}
            onSubmit={(e) => {
              if (
                !window.confirm(
                  onKhata
                    ? "Return this bill? Stock goes back and the linked khata entry is removed."
                    : "Return this bill? Stock goes back and the bill is marked returned.",
                )
              ) {
                e.preventDefault();
              }
            }}
          >
            <button
              type="submit"
              className="btn-secondary w-full"
              disabled={returning || deleting || blocked}
            >
              <RotateCcw className="h-4 w-4" />
              {returning ? "Returning..." : "Return bill"}
            </button>
          </form>
          <form
            action={deleteAction}
            onSubmit={(e) => {
              if (
                !window.confirm(
                  onKhata
                    ? "Delete this bill? Stock goes back and the linked khata entry is removed."
                    : "Delete this bill? Stock goes back.",
                )
              ) {
                e.preventDefault();
              }
            }}
          >
            <button
              type="submit"
              className="btn-danger w-full"
              disabled={deleting || returning || blocked}
            >
              <Trash2 className="h-4 w-4" />
              {deleting ? "Deleting..." : "Delete bill"}
            </button>
          </form>
          {returnState.error ? (
            <p className="text-sm text-danger" role="alert">
              {returnState.error}
            </p>
          ) : null}
          {deleteState.error ? (
            <p className="text-sm text-danger" role="alert">
              {deleteState.error}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
