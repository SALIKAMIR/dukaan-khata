"use client";

import { useActionState, useEffect, useState } from "react";
import {
  createProductAction,
  updateProductAction,
  type ProductState,
} from "@/lib/actions/products";
import { UNITS, allowsDecimal, unitLabel } from "@/lib/stock";

export type ProductFormValues = {
  id?: string;
  name: string;
  category: string | null;
  unit: string;
  price: number;
  costPrice: number;
  lowStockLimit: number | null;
  sku: string | null;
};

const initial: ProductState = {};

export default function ProductForm({
  product,
  defaultLimit,
  onDone,
}: {
  product?: ProductFormValues;
  defaultLimit: number;
  onDone: () => void;
}) {
  const action = product?.id
    ? updateProductAction.bind(null, product.id)
    : createProductAction;
  const [state, formAction, pending] = useActionState(action, initial);
  const [form, setForm] = useState({
    name: product?.name ?? "",
    category: product?.category ?? "",
    unit: product?.unit ?? "PIECE",
    price: product?.price != null ? String(product.price) : "",
    costPrice: product?.costPrice != null ? String(product.costPrice) : "",
    stockQty: "",
    lowStockLimit: product?.lowStockLimit != null ? String(product.lowStockLimit) : "",
    sku: product?.sku ?? "",
  });

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    if (state.saved) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.savedAt]);

  const decimal = allowsDecimal(form.unit);

  return (
    <form action={formAction} className="flex min-h-full flex-col">
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="prod-name">
            Product name
          </label>
          <input
            id="prod-name"
            name="name"
            required
            maxLength={80}
            data-autofocus
            value={form.name}
            onChange={set("name")}
            className="field"
            placeholder="Tata Salt"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="prod-category">
              Category
            </label>
            <input
              id="prod-category"
              name="category"
              maxLength={40}
              value={form.category}
              onChange={set("category")}
              className="field"
              placeholder="Optional"
            />
          </div>
          <div>
            <label className="label" htmlFor="prod-sku">
              SKU
            </label>
            <input
              id="prod-sku"
              name="sku"
              maxLength={40}
              value={form.sku}
              onChange={set("sku")}
              className="field uppercase"
              placeholder="Optional"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="prod-unit">
              Unit
            </label>
            <select
              id="prod-unit"
              name="unit"
              value={form.unit}
              onChange={set("unit")}
              className="field"
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {unitLabel(u)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="prod-limit">
              Low stock limit
            </label>
            <input
              id="prod-limit"
              name="lowStockLimit"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={form.lowStockLimit}
              onChange={set("lowStockLimit")}
              className="field num"
              placeholder={`Shop default (${defaultLimit})`}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="prod-price">
              Selling price (₹)
            </label>
            <input
              id="prod-price"
              name="price"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              required
              value={form.price}
              onChange={set("price")}
              className="field num"
              placeholder="0"
            />
          </div>
          <div>
            <label className="label" htmlFor="prod-cost">
              Cost price (₹)
            </label>
            <input
              id="prod-cost"
              name="costPrice"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              required
              value={form.costPrice}
              onChange={set("costPrice")}
              className="field num"
              placeholder="0"
            />
          </div>
        </div>

        {!product?.id ? (
          <div>
            <label className="label" htmlFor="prod-stock">
              Opening stock ({unitLabel(form.unit)})
            </label>
            <input
              id="prod-stock"
              name="stockQty"
              type="text"
              inputMode={decimal ? "decimal" : "numeric"}
              value={form.stockQty}
              onChange={set("stockQty")}
              className="field num"
              placeholder="0"
            />
          </div>
        ) : null}

        {state.error ? (
          <p
            className="tick-enter rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger"
            role="alert"
          >
            {state.error}
          </p>
        ) : null}
      </div>

      <div className="mt-7 flex gap-3 border-t border-line pt-5">
        <button type="button" onClick={onDone} className="btn-secondary flex-1">
          Cancel
        </button>
        <button type="submit" className="btn-primary flex-1" disabled={pending}>
          {pending ? "Saving..." : product?.id ? "Save changes" : "Add product"}
        </button>
      </div>
    </form>
  );
}
