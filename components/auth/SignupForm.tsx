"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signupAction, type AuthState } from "@/lib/actions/auth";

const initial: AuthState = {};

export default function SignupForm() {
  const [state, formAction, pending] = useActionState(signupAction, initial);
  const [form, setForm] = useState({
    shopName: "",
    ownerName: "",
    phone: "",
    email: "",
    password: "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <div className="card p-6 sm:p-7">
      <h1 className="display text-2xl text-ink">Create your khata</h1>
      <p className="mt-1.5 text-sm text-muted">One account for your shop.</p>

      <form action={formAction} className="mt-6 space-y-4">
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
            placeholder="Sharma General Store"
          />
        </div>
        <div>
          <label className="label" htmlFor="ownerName">
            Owner name
          </label>
          <input
            id="ownerName"
            name="ownerName"
            required
            maxLength={80}
            value={form.ownerName}
            onChange={set("ownerName")}
            className="field"
            placeholder="Ramesh Sharma"
          />
        </div>
        <div>
          <label className="label" htmlFor="phone">
            Mobile number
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
            placeholder="98765 43210"
          />
        </div>
        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={set("email")}
            className="field"
            placeholder="you@shop.com"
          />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={form.password}
            onChange={set("password")}
            className="field"
            placeholder="At least 8 characters"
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
        <button type="submit" className="btn-primary w-full" disabled={pending}>
          {pending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 border-t border-line pt-5 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="link font-medium text-accent">
          Sign in
        </Link>
      </p>
    </div>
  );
}
