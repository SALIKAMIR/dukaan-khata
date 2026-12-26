"use client";

import { useActionState, useEffect, useState } from "react";
import {
  createCustomerAction,
  updateCustomerAction,
  type CustomerState,
} from "@/lib/actions/customers";

export type CustomerFormValues = {
  id?: string;
  name: string;
  phone: string;
  address: string | null;
  note: string | null;
  reminderDate: string | null;
};

const initial: CustomerState = {};

export default function CustomerForm({
  customer,
  onDone,
}: {
  customer?: CustomerFormValues;
  onDone: () => void;
}) {
  const action = customer?.id
    ? updateCustomerAction.bind(null, customer.id)
    : createCustomerAction;
  const [state, formAction, pending] = useActionState(action, initial);
  const [form, setForm] = useState({
    name: customer?.name ?? "",
    phone: customer?.phone ?? "",
    address: customer?.address ?? "",
    note: customer?.note ?? "",
    reminderDate: customer?.reminderDate ?? "",
  });

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    if (state.saved) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.saved]);

  return (
    <form action={formAction} className="flex min-h-full flex-col">
      <div className="space-y-4">
        <div>
          <label className="label" htmlFor="cust-name">
            Name
          </label>
          <input
            id="cust-name"
            name="name"
            required
            maxLength={80}
            data-autofocus
            value={form.name}
            onChange={set("name")}
            className="field"
            placeholder="Customer name"
          />
        </div>
        <div>
          <label className="label" htmlFor="cust-phone">
            Mobile number
          </label>
          <input
            id="cust-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            required
            value={form.phone}
            onChange={set("phone")}
            className="field num"
            placeholder="98765 43210"
          />
        </div>
        <div>
          <label className="label" htmlFor="cust-address">
            Address
          </label>
          <input
            id="cust-address"
            name="address"
            maxLength={200}
            value={form.address}
            onChange={set("address")}
            className="field"
            placeholder="Optional"
          />
        </div>
        <div>
          <label className="label" htmlFor="cust-note">
            Note
          </label>
          <input
            id="cust-note"
            name="note"
            maxLength={300}
            value={form.note}
            onChange={set("note")}
            className="field"
            placeholder="Optional"
          />
        </div>
        <div>
          <label className="label" htmlFor="cust-reminder">
            Reminder date
          </label>
          <input
            id="cust-reminder"
            name="reminderDate"
            type="date"
            value={form.reminderDate}
            onChange={set("reminderDate")}
            className="field num"
          />
        </div>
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
          {pending ? "Saving..." : customer?.id ? "Save changes" : "Add customer"}
        </button>
      </div>
    </form>
  );
}
