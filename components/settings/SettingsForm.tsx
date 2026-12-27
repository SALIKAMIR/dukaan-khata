"use client";

import { useActionState, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { updateSettingsAction, type SettingsState } from "@/lib/actions/settings";

const initial: SettingsState = {};

export default function SettingsForm({
  shopName,
  phone,
  reminderMessage,
  address,
  billFooter,
  lowStockLimit,
}: {
  shopName: string;
  phone: string;
  reminderMessage: string;
  address: string;
  billFooter: string;
  lowStockLimit: number;
}) {
  const [state, formAction, pending] = useActionState(updateSettingsAction, initial);
  const [form, setForm] = useState({
    shopName,
    phone,
    reminderMessage,
    address,
    billFooter,
    lowStockLimit: String(lowStockLimit),
  });
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    if (!state.saved) return;
    setShowSaved(true);
    const timer = setTimeout(() => setShowSaved(false), 3000);
    return () => clearTimeout(timer);
  }, [state]);

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <form action={formAction} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="shopName">
            Shop name
          </label>
          <input
            id="shopName"
            name="shopName"
            required
            maxLength={80}
            value={form.shopName}
            onChange={set("shopName")}
            className="field"
          />
        </div>
        <div>
          <label className="label" htmlFor="phone">
            Owner mobile number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            required
            value={form.phone}
            onChange={set("phone")}
            className="field num"
          />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="address">
          Shop address
        </label>
        <input
          id="address"
          name="address"
          maxLength={200}
          value={form.address}
          onChange={set("address")}
          className="field"
          placeholder="Optional, shown on the bill"
        />
      </div>

      <div>
        <label className="label" htmlFor="reminderMessage">
          WhatsApp reminder message
        </label>
        <textarea
          id="reminderMessage"
          name="reminderMessage"
          required
          rows={4}
          maxLength={500}
          value={form.reminderMessage}
          onChange={set("reminderMessage")}
          className="field resize-y"
        />
        <p className="mt-1.5 text-xs text-muted">
          Use {"{shop}"}, {"{customer}"} and {"{amount}"}.
        </p>
      </div>

      <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="billFooter">
            Bill footer line
          </label>
          <input
            id="billFooter"
            name="billFooter"
            maxLength={140}
            value={form.billFooter}
            onChange={set("billFooter")}
            className="field"
            placeholder="Short line at the bottom of the bill"
          />
        </div>
        <div>
          <label className="label" htmlFor="lowStockLimit">
            Default low stock limit
          </label>
          <input
            id="lowStockLimit"
            name="lowStockLimit"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            required
            value={form.lowStockLimit}
            onChange={set("lowStockLimit")}
            className="field num"
          />
          <p className="mt-1.5 text-xs text-muted">
            Products at or below this quantity count as low stock.
          </p>
        </div>
      </div>

      {state.error ? (
        <p className="tick-enter rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="flex h-5 items-center" aria-live="polite">
        {showSaved ? (
          <span
            id="settings-saved"
            role="status"
            className="tick-enter inline-flex items-center gap-1.5 text-sm font-medium text-accent"
          >
            <Check className="h-4 w-4" />
            Saved
          </span>
        ) : null}
      </div>
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
