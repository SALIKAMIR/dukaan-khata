"use client";

import { useActionState, useEffect, useState } from "react";
import { updateSettingsAction, type SettingsState } from "@/lib/actions/settings";

const initial: SettingsState = {};

export default function SettingsForm({
  shopName,
  phone,
  reminderMessage,
}: {
  shopName: string;
  phone: string;
  reminderMessage: string;
}) {
  const [state, formAction, pending] = useActionState(updateSettingsAction, initial);
  const [form, setForm] = useState({ shopName, phone, reminderMessage });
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
          className="field"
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
      {state.error ? (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}
      {showSaved ? (
        <p
          id="settings-saved"
          className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent"
          role="status"
        >
          Settings saved.
        </p>
      ) : null}
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
