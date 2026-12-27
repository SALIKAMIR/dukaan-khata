"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getShop } from "@/lib/auth";
import { isValidPhone, normalizePhone } from "@/lib/format";

export type SettingsState = { error?: string; saved?: boolean; savedAt?: number };

export async function updateSettingsAction(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const shopName = String(formData.get("shopName") ?? "").trim();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const reminderMessage = String(formData.get("reminderMessage") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const billFooter = String(formData.get("billFooter") ?? "").trim();
  const lowStockRaw = String(formData.get("lowStockLimit") ?? "").trim();

  if (!shopName) return { error: "Enter your shop name." };
  if (shopName.length > 80) return { error: "Shop name is too long." };
  if (!isValidPhone(phoneRaw)) return { error: "Enter a valid 10-digit mobile number." };
  if (!reminderMessage) return { error: "Enter a reminder message." };
  if (reminderMessage.length > 500) return { error: "Reminder message is too long." };
  if (address.length > 200) return { error: "Shop address is too long." };
  if (billFooter.length > 140) return { error: "Bill footer is too long." };

  if (!/^\d+$/.test(lowStockRaw)) {
    return { error: "Enter the low stock limit in whole units." };
  }
  const lowStockLimit = Number(lowStockRaw);
  if (!Number.isSafeInteger(lowStockLimit) || lowStockLimit > 1000000) {
    return { error: "Low stock limit is too large." };
  }

  await db.shop.update({
    where: { id: shop.id },
    data: {
      shopName,
      phone: normalizePhone(phoneRaw),
      reminderMessage,
      address: address || null,
      billFooter,
      lowStockLimit,
    },
  });

  revalidatePath("/", "layout");
  return { saved: true, savedAt: Date.now() };
}
