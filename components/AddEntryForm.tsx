"use client";

import { useActionState, useEffect, useState } from "react";
import { addEntryAction, type EntryState } from "@/lib/actions/entries";

const initial: EntryState = {};

export default function AddEntryForm({
  customerId,
  today,
  onSaved,
}: {
  customerId: string;
  today: string;
  onSaved?: () => void;
}) {
  const [type, setType] = useState<"UDHAAR" | "PAYMENT">("UDHAAR");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(today);
  const [state, formAction, pending] = useActionState(addEntryAction, initial);

  useEffect(() => {
    if (state.savedAt) {
      setAmount("");
      setNote("");
      setDate(today);
      setType("UDHAAR");
      onSaved?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.savedAt]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="customerId" value={customerId} />
      <input type="hidden" name="type" value={type} />

      <div className="grid grid-cols-2 gap-1 rounded-lg bg-paper p-1">
        <button
          type="button"
          onClick={() => setType("UDHAAR")}
          className={`rounded-md py-2 text-sm font-medium transition-colors ${
            type === "UDHAAR" ? "bg-card text-ink shadow-sm" : "text-muted hover:text-ink"
          }`}
          aria-pressed={type === "UDHAAR"}
        >
          Udhaar
        </button>
        <button
          type="button"
          onClick={() => setType("PAYMENT")}
          className={`rounded-md py-2 text-sm font-medium transition-colors ${
            type === "PAYMENT" ? "bg-card text-ink shadow-sm" : "text-muted hover:text-ink"
          }`}
          aria-pressed={type === "PAYMENT"}
        >
          Payment
        </button>
      </div>

      <div>
        <label className="label" htmlFor="entry-amount">
          Amount (₹)
        </label>
        <input
          id="entry-amount"
          name="amount"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="field"
          placeholder="0"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="entry-date">
            Date
          </label>
          <input
            id="entry-date"
            name="date"
            type="date"
            required
            max={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="field"
          />
        </div>
        <div>
          <label className="label" htmlFor="entry-note">
            Note
          </label>
          <input
            id="entry-note"
            name="note"
            maxLength={200}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="field"
            placeholder="Optional"
          />
        </div>
      </div>

      {state.error ? (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "Saving..." : type === "UDHAAR" ? "Add udhaar" : "Add payment"}
      </button>
    </form>
  );
}
