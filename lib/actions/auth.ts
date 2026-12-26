"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { isValidEmail, isValidPhone, normalizePhone } from "@/lib/format";

export type AuthState = { error?: string };

export async function signupAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const shopName = String(formData.get("shopName") ?? "").trim();
  const ownerName = String(formData.get("ownerName") ?? "").trim();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!shopName) return { error: "Enter your shop name." };
  if (shopName.length > 80) return { error: "Shop name is too long." };
  if (!ownerName) return { error: "Enter the owner name." };
  if (!isValidPhone(phoneRaw)) return { error: "Enter a valid 10-digit mobile number." };
  if (!isValidEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };

  const existing = await db.shop.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const passwordHash = await hashPassword(password);
  const shop = await db.shop.create({
    data: {
      shopName,
      ownerName,
      phone: normalizePhone(phoneRaw),
      email,
      passwordHash,
    },
  });

  await createSession(shop.id);
  redirect("/dashboard");
}

export async function loginAction(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  const shop = await db.shop.findUnique({ where: { email } });
  if (!shop) {
    return { error: "Email or password is wrong." };
  }

  const ok = await verifyPassword(password, shop.passwordHash);
  if (!ok) {
    return { error: "Email or password is wrong." };
  }

  await createSession(shop.id);
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
