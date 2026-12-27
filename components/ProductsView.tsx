"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PackagePlus, Pencil, Plus, Search } from "lucide-react";
import type { ProductRow } from "@/lib/products";
import { formatMoney } from "@/lib/format";
import { formatQty, isLowStock, stockStatusText, unitLabel } from "@/lib/stock";
import Drawer from "@/components/Drawer";
import ProductForm from "@/components/ProductForm";
import RestockForm from "@/components/RestockForm";
import ProductActions from "@/components/ProductActions";
import EmptyState from "@/components/EmptyState";

type DrawerState =
  | { kind: "add" }
  | { kind: "edit"; product: ProductRow }
  | { kind: "restock"; product: ProductRow }
  | null;

export default function ProductsView({
  products,
  shopLimit,
  today,
}: {
  products: ProductRow[];
  shopLimit: number;
  today: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [showArchived, setShowArchived] = useState(false);
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const seen = useRef<Set<string>>(new Set());

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) if (p.category) set.add(p.category);
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (!showArchived && p.archived) return false;
      if (category !== "ALL" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q) ||
        (p.sku ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, query, category, showArchived]);

  for (const p of filtered) seen.current.add(p.id);

  const hasProducts = products.length > 0;
  const lowCount = products.filter((p) => isLowStock(p, shopLimit)).length;
  const activeCount = products.filter((p) => !p.archived).length;
  const filteredActive = filtered.filter((p) => !p.archived).length;

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="eyebrow">Stock</div>
          <h1 className="display mt-2 text-[28px] leading-none text-ink">Products</h1>
        </div>
        {hasProducts ? (
          <button type="button" onClick={() => setDrawer({ kind: "add" })} className="btn-primary btn-sm">
            <Plus className="h-4 w-4" />
            Add product
          </button>
        ) : null}
      </div>

      {!hasProducts ? (
        <div className="card mt-6">
          <EmptyState art="box" title="No products yet.">
            <button type="button" onClick={() => setDrawer({ kind: "add" })} className="btn-primary">
              <Plus className="h-4 w-4" />
              Add product
            </button>
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs text-muted">
            <span className="num">
              {activeCount} {activeCount === 1 ? "product" : "products"}
            </span>
            {lowCount > 0 ? (
              <span className="num font-medium text-danger">{lowCount} low stock</span>
            ) : (
              <span className="text-muted">Stock levels fine</span>
            )}
          </div>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search product, category or SKU"
              aria-label="Search products"
              className="field pl-10"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="field w-auto max-w-[180px] py-1.5 text-[13px]"
            >
              <option value="ALL">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-card px-3 py-1.5 text-[13px] text-ink-soft">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="accent-[var(--color-accent)]"
              />
              Archived
            </label>
            <span className="num ml-auto text-xs text-muted">
              {filtered.length} shown
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="card mt-3">
              <EmptyState art="search" title="No product found.">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("ALL");
                    setShowArchived(false);
                  }}
                  className="btn-secondary btn-sm"
                >
                  Clear filters
                </button>
              </EmptyState>
            </div>
          ) : (
            <div className="card mt-3 divide-y divide-line overflow-hidden">
              {filtered.map((p, i) => {
                const low = isLowStock(p, shopLimit);
                const out = p.stockMilli <= 0;
                const status = stockStatusText(p, shopLimit);
                const isNew = !seen.current.has(p.id);
                return (
                  <div
                    key={p.id}
                    className={`row-rule group flex items-center gap-1 pr-2 transition-colors hover:bg-paper/60 ${
                      isNew ? "row-enter" : ""
                    } ${p.archived ? "opacity-70" : ""}`}
                    style={
                      isNew
                        ? ({ "--row-delay": `${Math.min(i, 8) * 30}ms` } as React.CSSProperties)
                        : undefined
                    }
                  >
                    <button
                      type="button"
                      onClick={() => setDrawer({ kind: "edit", product: p })}
                      className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3.5 text-left sm:px-5"
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[10px] font-semibold uppercase ${
                          out || low ? "bg-danger-soft text-danger" : "bg-accent-soft text-accent"
                        }`}
                      >
                        {unitLabel(p.unit).slice(0, 3)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-[15px] font-medium text-ink">{p.name}</span>
                          {p.archived ? (
                            <span className="shrink-0 rounded-md bg-paper px-1.5 py-0.5 text-[11px] font-medium text-muted">
                              Archived
                            </span>
                          ) : out ? (
                            <span className="shrink-0 rounded-md bg-danger-soft px-1.5 py-0.5 text-[11px] font-medium text-danger">
                              Out
                            </span>
                          ) : low ? (
                            <span className="shrink-0 rounded-md bg-danger-soft px-1.5 py-0.5 text-[11px] font-medium text-danger">
                              Low
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                          <span>{p.category ?? "Uncategorised"}</span>
                          {p.sku ? <span className="num">· {p.sku}</span> : null}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="num text-[15px] font-semibold text-ink">
                          {formatMoney(p.price)}
                        </div>
                        <div
                          className={`num mt-0.5 text-xs ${
                            out || low ? "font-medium text-danger" : "text-muted"
                          }`}
                        >
                          {formatQty(p.stockMilli, p.unit)}
                        </div>
                      </div>
                      <Pencil className="hidden h-3.5 w-3.5 shrink-0 text-muted/60 sm:block" />
                    </button>
                    {!p.archived ? (
                      <button
                        type="button"
                        onClick={() => setDrawer({ kind: "restock", product: p })}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-accent-soft hover:text-accent active:scale-95"
                        aria-label={`Restock ${p.name}`}
                        title={status}
                      >
                        <PackagePlus className="h-[18px] w-[18px]" />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
          {filteredActive === 0 && filtered.length > 0 ? (
            <p className="mt-3 px-1 text-xs text-muted">All shown products are archived.</p>
          ) : null}
        </>
      )}

      {drawer?.kind === "add" ? (
        <Drawer title="Add product" onClose={() => setDrawer(null)}>
          <ProductForm
            defaultLimit={shopLimit}
            onDone={() => {
              setDrawer(null);
              router.refresh();
            }}
          />
        </Drawer>
      ) : null}

      {drawer?.kind === "edit" ? (
        <Drawer title="Edit product" onClose={() => setDrawer(null)}>
          <ProductForm
            product={drawer.product}
            defaultLimit={shopLimit}
            onDone={() => {
              setDrawer(null);
              router.refresh();
            }}
          />
          <ProductActions
            product={{
              id: drawer.product.id,
              name: drawer.product.name,
              archived: drawer.product.archived,
            }}
            onDone={() => {
              setDrawer(null);
              router.refresh();
            }}
          />
        </Drawer>
      ) : null}

      {drawer?.kind === "restock" ? (
        <Drawer title="Add stock" onClose={() => setDrawer(null)}>
          <div className="mb-5">
            <div className="text-sm font-medium text-ink">{drawer.product.name}</div>
            <div className="text-xs text-muted">
              {drawer.product.category ?? "Uncategorised"} · {formatMoney(drawer.product.price)}
            </div>
          </div>
          <RestockForm
            product={drawer.product}
            today={today}
            onDone={() => {
              setDrawer(null);
              router.refresh();
            }}
          />
        </Drawer>
      ) : null}
    </div>
  );
}
