"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getShop } from "@/lib/auth";
import { isValidPhone, normalizePhone } from "@/lib/format";

export type SettingsState = { error?: string; saved?: boolean };

export async function updateSettingsAction(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const shopName = String(formData.get("shopName") ?? "").trim();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const reminderMessage = String(formData.get("reminderMessage") ?? "").trim();

  if (!shopName) return { error: "Enter your shop name." };
  if (shopName.length > 80) return { error: "Shop name is too long." };
  if (!isValidPhone(phoneRaw)) return { error: "Enter a valid 10-digit mobile number." };
  if (!reminderMessage) return { error: "Enter a reminder message." };
  if (reminderMessage.length > 500) return { error: "Reminder message is too long." };

  await db.shop.update({
    where: { id: shop.id },
    data: {
      shopName,
      phone: normalizePhone(phoneRaw),
      reminderMessage,
    },
  });

  revalidatePath("/", "layout");
  return { saved: true };
}
