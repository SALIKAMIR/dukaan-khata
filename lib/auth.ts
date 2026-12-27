import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

const COOKIE_NAME = "dk_session";
const SESSION_DAYS = 30;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(shopId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000);
  await db.session.create({ data: { token, shopId, expiresAt } });
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (token) {
    await db.session.deleteMany({ where: { token } }).catch(() => {});
  }
  store.delete(COOKIE_NAME);
}

export type ShopSession = {
  id: string;
  shopName: string;
  ownerName: string;
  phone: string;
  email: string;
  reminderMessage: string;
  address: string | null;
  billFooter: string;
  lowStockLimit: number;
};

export const getShop = cache(async (): Promise<ShopSession | null> => {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { token },
    include: { shop: true },
  });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await db.session.deleteMany({ where: { token } }).catch(() => {});
    return null;
  }
  const { shop } = session;
  return {
    id: shop.id,
    shopName: shop.shopName,
    ownerName: shop.ownerName,
    phone: shop.phone,
    email: shop.email,
    reminderMessage: shop.reminderMessage,
    address: shop.address,
    billFooter: shop.billFooter,
    lowStockLimit: shop.lowStockLimit,
  };
});

export async function requireShop(): Promise<ShopSession> {
  const shop = await getShop();
  if (!shop) redirect("/login");
  return shop;
}
