"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getShop } from "@/lib/auth";
import { isValidDateStr, isValidPhone, normalizePhone } from "@/lib/format";

export type CustomerState = { error?: string; saved?: boolean; savedAt?: number };

function parseCustomerForm(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const reminderDateRaw = String(formData.get("reminderDate") ?? "").trim();

  if (!name) return { error: "Enter the customer name." } as const;
  if (name.length > 80) return { error: "Name is too long." } as const;
  if (!isValidPhone(phoneRaw)) return { error: "Enter a valid 10-digit mobile number." } as const;
  if (address.length > 200) return { error: "Address is too long." } as const;
  if (note.length > 300) return { error: "Note is too long." } as const;
  if (reminderDateRaw && !isValidDateStr(reminderDateRaw)) {
    return { error: "Enter a valid reminder date." } as const;
  }

  return {
    data: {
      name,
      phone: normalizePhone(phoneRaw),
      address: address || null,
      note: note || null,
      reminderDate: reminderDateRaw || null,
    },
  } as const;
}

export async function createCustomerAction(
  _prev: CustomerState,
  formData: FormData,
): Promise<CustomerState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const parsed = parseCustomerForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  await db.customer.create({
    data: { ...parsed.data, shopId: shop.id },
  });

  revalidatePath("/customers");
  revalidatePath("/dashboard");
  return { saved: true, savedAt: Date.now() };
}

export async function updateCustomerAction(
  customerId: string,
  _prev: CustomerState,
  formData: FormData,
): Promise<CustomerState> {
  const shop = await getShop();
  if (!shop) return { error: "Your session has ended. Sign in again." };

  const existing = await db.customer.findFirst({
    where: { id: customerId, shopId: shop.id },
  });
  if (!existing) return { error: "Customer not found." };

  const parsed = parseCustomerForm(formData);
  if ("error" in parsed) return { error: parsed.error };

  await db.customer.update({
    where: { id: existing.id },
    data: parsed.data,
  });

  revalidatePath("/customers");
  revalidatePath(`/customers/${customerId}`);
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  return { saved: true, savedAt: Date.now() };
}

export async function deleteCustomerAction(customerId: string): Promise<void> {
  const shop = await getShop();
  if (!shop) redirect("/login");

  await db.customer.deleteMany({
    where: { id: customerId, shopId: shop.id },
  });

  revalidatePath("/customers");
  revalidatePath("/dashboard");
  revalidatePath("/reports");
  redirect("/customers");
}
