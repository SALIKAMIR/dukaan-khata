"use client";

import { useActionState, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { restockAction, type RestockState } from "@/lib/actions/products";
import { formatQty } from "@/lib/stock";

const initial: RestockState = {};

export default function RestockForm({
  product,
  today,
  onDone,
}: {
  product: { id: string; name: string; unit: string; stockMilli: number; costPrice: number };
  today: string;
  onDone: () => void;
}) {
  const action = restockAction.bind(null, product.id);
  const [state, formAction, pending] = useActionState(action, initial);
  const [form, setForm] = useState({
    qty: "",
    costPrice: "",
    supplier: "",
    note: "",
    date: today,
  });
  const [tick, setTick] = useState(false);

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    if (!state.saved) return;
    setTick(true);
    const timer = window.setTimeout(() => onDone(), 450);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.savedAt]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="flex items-center justify-between rounded-lg border border-line bg-paper/60 px-3.5 py-3">
        <span className="text-sm text-ink-soft">In stock now</span>
        <span className="num text-sm font-medium text-ink">
          {formatQty(product.stockMilli, product.unit)}
        </span>
      </div>

      <input type="hidden" name="productId" value={product.id} />

      <div>
        <label className="label" htmlFor="restock-qty">
          Quantity added ({product.unit === "PIECE" ? "pieces" : product.unit === "PACKET" ? "packets" : product.unit.toLowerCase()})
        </label>
        <input
          id="restock-qty"
          name="qty"
          type="text"
          inputMode={product.unit === "KG" || product.unit === "GRAM" || product.unit === "LITRE" ? "decimal" : "numeric"}
          required
          data-autofocus
          value={form.qty}
          onChange={set("qty")}
          className="field num"
          placeholder="0"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="restock-cost">
            New cost price (₹)
          </label>
          <input
            id="restock-cost"
            name="costPrice"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={form.costPrice}
            onChange={set("costPrice")}
            className="field num"
            placeholder={`${product.costPrice}`}
          />
        </div>
        <div>
          <label className="label" htmlFor="restock-date">
            Date
          </label>
          <input
            id="restock-date"
            name="date"
            type="date"
            required
            max={today}
            value={form.date}
            onChange={set("date")}
            className="field num"
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="restock-supplier">
          Supplier
        </label>
        <input
          id="restock-supplier"
          name="supplier"
          maxLength={80}
          value={form.supplier}
          onChange={set("supplier")}
          className="field"
          placeholder="Optional"
        />
      </div>

      <div>
        <label className="label" htmlFor="restock-note">
          Note
        </label>
        <input
          id="restock-note"
          name="note"
          maxLength={120}
          value={form.note}
          onChange={set("note")}
          className="field"
          placeholder="Optional"
        />
      </div>

      {state.error ? (
        <p className="tick-enter rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn-primary w-full py-3" disabled={pending}>
        {pending ? "Adding stock..." : "Add stock"}
      </button>
      <div className="flex h-5 items-center justify-center" aria-live="polite">
        {tick ? (
          <span className="tick-enter inline-flex items-center gap-1.5 text-xs font-medium text-accent">
            <Check className="h-3.5 w-3.5" />
            Stock added
          </span>
        ) : null}
      </div>
    </form>
  );
}
