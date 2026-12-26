"use client";

import { useActionState, useEffect, useState } from "react";
import { Check } from "lucide-react";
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
  const [tick, setTick] = useState(false);
  const [state, formAction, pending] = useActionState(addEntryAction, initial);

  useEffect(() => {
    if (state.savedAt) {
      setAmount("");
      setNote("");
      setDate(today);
      setType("UDHAAR");
      setTick(true);
      const timer = window.setTimeout(() => setTick(false), 1800);
      onSaved?.();
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.savedAt]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="customerId" value={customerId} />
      <input type="hidden" name="type" value={type} />

      <div className="relative grid grid-cols-2 rounded-lg bg-paper p-1">
        <span
          aria-hidden
          className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-md border border-line bg-card shadow-[0_1px_1px_rgba(29,35,32,0.04)] transition-transform duration-300"
          style={{
            transform: type === "PAYMENT" ? "translateX(100%)" : "translateX(0)",
            transitionTimingFunction: "var(--ease-out)",
          }}
        />
        <button
          type="button"
          onClick={() => setType("UDHAAR")}
          className={`relative z-10 rounded-md py-2 text-sm font-medium transition-colors ${
            type === "UDHAAR" ? "text-ink" : "text-muted hover:text-ink"
          }`}
          aria-pressed={type === "UDHAAR"}
        >
          Udhaar
        </button>
        <button
          type="button"
          onClick={() => setType("PAYMENT")}
          className={`relative z-10 rounded-md py-2 text-sm font-medium transition-colors ${
            type === "PAYMENT" ? "text-ink" : "text-muted hover:text-ink"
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
          data-autofocus
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="field num"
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
            className="field num"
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
        <p className="tick-enter rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn-primary w-full py-3" disabled={pending}>
        {pending ? "Saving..." : type === "UDHAAR" ? "Add udhaar" : "Add payment"}
      </button>
      <div className="flex h-5 items-center justify-center" aria-live="polite">
        {tick ? (
          <span className="tick-enter inline-flex items-center gap-1.5 text-xs font-medium text-accent">
            <Check className="h-3.5 w-3.5" />
            Saved
          </span>
        ) : null}
      </div>
    </form>
  );
}
