"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Search, X } from "lucide-react";
import type { CustomerBalance } from "@/lib/data";
import type { ProductRow } from "@/lib/products";
import { createSaleAction, type SaleActionState } from "@/lib/actions/sales";
import { formatMoney, formatPhone } from "@/lib/format";
import { allowsDecimal, formatQty, parseQty, qtyText, unitLabel } from "@/lib/stock";
import { billNoText, lineTotalFor } from "@/lib/sales";

type CartLine = {
  productId: string;
  name: string;
  unit: string;
  price: number;
  stockMilli: number;
  qty: string;
};

type Mode = "CASH" | "UPI" | "UDHAAR";
const MODES: Mode[] = ["CASH", "UPI", "UDHAAR"];
const MODE_LABEL: Record<Mode, string> = { CASH: "Cash", UPI: "UPI", UDHAAR: "Udhaar" };

function lineState(line: CartLine) {
  const parsed = parseQty(line.qty, line.unit);
  if ("error" in parsed) return { ok: false as const, error: parsed.error, total: 0 };
  if (parsed.milli > line.stockMilli) {
    return {
      ok: false as const,
      error:
        line.stockMilli <= 0
          ? "Out of stock."
          : `Only ${formatQty(line.stockMilli, line.unit)} in stock.`,
      total: 0,
    };
  }
  return { ok: true as const, error: null, total: lineTotalFor(parsed.milli, line.price) };
}

const initialState: SaleActionState = {};

export default function NewSaleView({
  products,
  customers,
  nextBillNo,
  today,
}: {
  products: ProductRow[];
  customers: CustomerBalance[];
  nextBillNo: number;
  today: string;
}) {
  const router = useRouter();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Mode>("CASH");
  const [customerId, setCustomerId] = useState("");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [discount, setDiscount] = useState("");
  const [date, setDate] = useState(today);
  const [note, setNote] = useState("");
  const [state, formAction, pending] = useActionState(createSaleAction, initialState);

  useEffect(() => {
    if (state.saleId) router.push(`/sales/${state.saleId}`);
  }, [state.saleId, router]);

  const activeProducts = useMemo(() => products.filter((p) => !p.archived), [products]);

  const pickerList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeProducts;
    return activeProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q) ||
        (p.sku ?? "").toLowerCase().includes(q),
    );
  }, [activeProducts, query]);

  const addProduct = (p: ProductRow) => {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.productId === p.id);
      if (idx >= 0) {
        return prev.map((l, i) => {
          if (i !== idx) return l;
          const parsed = parseQty(l.qty, l.unit);
          const nextMilli = ("error" in parsed ? 0 : parsed.milli) + 1000;
          return { ...l, qty: qtyText(nextMilli) };
        });
      }
      return [
        ...prev,
        {
          productId: p.id,
          name: p.name,
          unit: p.unit,
          price: p.price,
          stockMilli: p.stockMilli,
          qty: "1",
        },
      ];
    });
  };

  const setQty = (productId: string, qty: string) =>
    setCart((prev) => prev.map((l) => (l.productId === productId ? { ...l, qty } : l)));

  const removeLine = (productId: string) =>
    setCart((prev) => prev.filter((l) => l.productId !== productId));

  const lines = cart.map((line) => ({ line, info: lineState(line) }));
  const subtotal = lines.reduce((sum, x) => sum + (x.info.ok ? x.info.total : 0), 0);
  const badLines = lines.filter((x) => !x.info.ok).length;
  const discountNum = /^\d+$/.test(discount.trim()) ? Number(discount.trim()) : 0;
  const discountTooBig = discountNum > subtotal;
  const total = Math.max(subtotal - Math.min(discountNum, subtotal), 0);
  const modeIndex = MODES.indexOf(mode);

  return (
    <div>
      <Link href="/sales" className="link text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" />
        Sales
      </Link>

      <div className="mt-4 flex items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Sales</div>
          <h1 className="display mt-2 text-[28px] leading-none text-ink">New sale</h1>
        </div>
        <div className="text-right">
          <div className="eyebrow">Bill</div>
          <div className="num mt-1.5 text-sm font-medium text-ink">{billNoText(nextBillNo)}</div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_380px] lg:items-start">
        {/* Product picker */}
        <div className="card p-4 sm:p-5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search product or category"
              aria-label="Search products"
              className="field pl-10"
            />
          </div>

          {activeProducts.length === 0 ? (
            <div className="px-2 py-8 text-center text-sm text-ink-soft">
              No products yet.{" "}
              <Link href="/products" className="link font-medium text-accent">
                Add products
              </Link>
            </div>
          ) : pickerList.length === 0 ? (
            <div className="px-2 py-8 text-center text-sm text-ink-soft">No product found.</div>
          ) : (
            <div className="mt-3 divide-y divide-line">
              {pickerList.map((p) => {
                const out = p.stockMilli <= 0;
                return (
                  <div key={p.id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-ink">{p.name}</div>
                      <div className="num mt-0.5 text-xs text-muted">
                        {formatMoney(p.price)} · {formatQty(p.stockMilli, p.unit)}
                        {p.category ? ` · ${p.category}` : ""}
                      </div>
                    </div>
                    {out ? (
                      <span className="shrink-0 rounded-md bg-danger-soft px-2 py-1 text-[11px] font-medium text-danger">
                        Out of stock
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addProduct(p)}
                        className="btn-secondary btn-sm shrink-0"
                        aria-label={`Add ${p.name} to sale`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Cart + payment */}
        <form action={formAction} className="space-y-4 lg:sticky lg:top-6">
          <input
            type="hidden"
            name="items"
            value={JSON.stringify(cart.map((c) => ({ productId: c.productId, qty: c.qty })))}
          />
          <input type="hidden" name="paymentMode" value={mode} />

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3.5 sm:px-5">
              <h2 className="eyebrow text-ink">Items</h2>
              <span className="num text-xs text-muted">
                {cart.length} {cart.length === 1 ? "item" : "items"}
              </span>
            </div>
            {cart.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-ink-soft">No items yet.</div>
            ) : (
              <div className="divide-y divide-line">
                {lines.map(({ line, info }) => (
                  <div key={line.productId} className="px-4 py-3 sm:px-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-ink">{line.name}</div>
                        <div className="num mt-0.5 text-xs text-muted">
                          {formatMoney(line.price)} / {unitLabel(line.unit)}
                        </div>
                      </div>
                      <div className="num shrink-0 text-sm font-semibold text-ink">
                        {formatMoney(info.ok ? info.total : 0)}
                      </div>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <input
                        aria-label={`Quantity for ${line.name}`}
                        value={line.qty}
                        onChange={(e) => setQty(line.productId, e.target.value)}
                        inputMode={allowsDecimal(line.unit) ? "decimal" : "numeric"}
                        className="field num h-9 w-24 py-1.5 text-sm"
                      />
                      <span className="text-xs text-muted">{unitLabel(line.unit)}</span>
                      <span className="num ml-auto text-xs text-muted">
                        Stock {qtyText(line.stockMilli)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeLine(line.productId)}
                        aria-label={`Remove ${line.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-danger-soft hover:text-danger"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {!info.ok ? (
                      <p className="mt-1.5 text-xs font-medium text-danger">{info.error}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card space-y-4 p-4 sm:p-5">
            {/* Payment mode */}
            <div>
              <div className="label">Payment</div>
              <div className="relative grid grid-cols-3 rounded-lg bg-paper p-1">
                <span
                  aria-hidden
                  className="absolute inset-y-1 left-1 rounded-md border border-line bg-card shadow-[0_1px_1px_rgba(29,35,32,0.04)] transition-transform duration-300"
                  style={{
                    width: "calc((100% - 8px) / 3)",
                    transform: `translateX(${modeIndex * 100}%)`,
                    transitionTimingFunction: "var(--ease-out)",
                  }}
                />
                {MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    aria-pressed={mode === m}
                    className={`relative z-10 rounded-md py-2 text-sm font-medium transition-colors ${
                      mode === m ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {MODE_LABEL[m]}
                  </button>
                ))}
              </div>
            </div>

            {/* Customer */}
            <div>
              <label className="label" htmlFor="sale-customer">
                Customer{" "}
                {mode === "UDHAAR" ? (
                  <span className="font-normal text-danger">· required for udhaar</span>
                ) : (
                  <span className="font-normal text-muted">· optional</span>
                )}
              </label>
              <select
                id="sale-customer"
                name="customerId"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                required={mode === "UDHAAR"}
                className="field"
              >
                <option value="">No customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {formatPhone(c.phone)}
                    {c.balance > 0 ? ` · baaki ${formatMoney(c.balance)}` : ""}
                  </option>
                ))}
                <option value="__new__">New customer</option>
              </select>
              {customerId === "__new__" ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="sale-new-name">
                      Name
                    </label>
                    <input
                      id="sale-new-name"
                      name="newCustomerName"
                      required
                      maxLength={80}
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="field"
                      placeholder="Customer name"
                    />
                  </div>
                  <div>
                    <label className="label" htmlFor="sale-new-phone">
                      Mobile number
                    </label>
                    <input
                      id="sale-new-phone"
                      name="newCustomerPhone"
                      type="tel"
                      inputMode="numeric"
                      required
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      className="field num"
                      placeholder="98765 43210"
                    />
                  </div>
                </div>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="sale-discount">
                  Discount (₹)
                </label>
                <input
                  id="sale-discount"
                  name="discount"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="field num"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="label" htmlFor="sale-date">
                  Date
                </label>
                <input
                  id="sale-date"
                  name="date"
                  type="date"
                  required
                  max={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="field num"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="sale-note">
                Note
              </label>
              <input
                id="sale-note"
                name="note"
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="field"
                placeholder="Optional"
              />
            </div>

            {discountTooBig ? (
              <p className="text-sm text-danger">Discount cannot be more than the bill amount.</p>
            ) : null}

            <div className="space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-ink-soft">
                <span>Subtotal</span>
                <span className="num">{formatMoney(subtotal)}</span>
              </div>
              {discountNum > 0 ? (
                <div className="flex justify-between text-ink-soft">
                  <span>Discount</span>
                  <span className="num">−{formatMoney(Math.min(discountNum, subtotal))}</span>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between pt-1">
                <span className="eyebrow">Total</span>
                <span className="display num text-2xl leading-none text-accent">
                  {formatMoney(total)}
                </span>
              </div>
            </div>

            {state.error ? (
              <p
                className="tick-enter rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger"
                role="alert"
              >
                {state.error}
              </p>
            ) : null}

            <button
              type="submit"
              className="btn-primary w-full py-3"
              disabled={pending || cart.length === 0 || badLines > 0 || discountTooBig}
            >
              {pending ? "Saving..." : "Save sale"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
