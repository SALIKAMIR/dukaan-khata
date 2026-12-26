"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getShop } from "@/lib/auth";
import { isValidDateStr, todayStr } from "@/lib/format";

export type EntryState = { error?: string; savedAt?: number };

export async function addEntryAction(
  _prev: EntryState,
  formData: FormData,
): Promise<EntryState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const customerId = String(formData.get("customerId") ?? "");
  const type = String(formData.get("type") ?? "");
  const amountRaw = String(formData.get("amount") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();

  if (type !== "UDHAAR" && type !== "PAYMENT") {
    return { error: "Choose udhaar or payment." };
  }

  const customer = await db.customer.findFirst({
    where: { id: customerId, shopId: shop.id },
  });
  if (!customer) return { error: "Customer not found." };

  if (!/^\d+$/.test(amountRaw)) {
    return { error: "Enter the amount in whole rupees." };
  }
  const amount = Number(amountRaw);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return { error: "Amount must be more than zero." };
  }
  if (amount > 100000000) {
    return { error: "Amount is too large." };
  }
  if (note.length > 200) return { error: "Note is too long." };

  if (!isValidDateStr(date)) return { error: "Enter a valid date." };
  if (date > todayStr()) return { error: "Date cannot be in the future." };

  await db.entry.create({
    data: {
      customerId: customer.id,
      type,
      amount,
      note: note || null,
      date,
    },
  });

  revalidatePath(`/customers/${customer.id}`);
  revalidatePath("/customers");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  return { savedAt: Date.now() };
}

export async function deleteEntryAction(entryId: string): Promise<void> {
  const shop = await getShop();
  if (!shop) return;

  const entry = await db.entry.findFirst({
    where: { id: entryId, customer: { shopId: shop.id } },
    select: { id: true, customerId: true },
  });
  if (!entry) return;

  await db.entry.delete({ where: { id: entry.id } });

  revalidatePath(`/customers/${entry.customerId}`);
  revalidatePath("/customers");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
}
