"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FileText, MessageCircle, Pencil, Trash2 } from "lucide-react";
import Drawer from "@/components/Drawer";
import CustomerForm, { type CustomerFormValues } from "@/components/CustomerForm";
import ConfirmForm from "@/components/ConfirmForm";
import { deleteCustomerAction } from "@/lib/actions/customers";
import { buildReminderMessage, whatsappUrl } from "@/lib/whatsapp";

export default function CustomerHeaderActions({
  customer,
  balance,
  shopName,
  reminderMessage,
}: {
  customer: CustomerFormValues & { id: string };
  balance: number;
  shopName: string;
  reminderMessage: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  const waHref =
    balance > 0
      ? whatsappUrl(
          customer.phone,
          buildReminderMessage(reminderMessage, {
            shop: shopName,
            customer: customer.name,
            amount: balance,
          }),
        )
      : null;

  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
        {waHref ? (
          <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn-primary btn-sm">
            <MessageCircle className="h-4 w-4" />
            WhatsApp reminder
          </a>
        ) : null}
        <Link href={`/statement/${customer.id}`} className="btn-secondary btn-sm">
          <FileText className="h-4 w-4" />
          Statement
        </Link>
        <button type="button" onClick={() => setEditing(true)} className="btn-secondary btn-sm">
          <Pencil className="h-4 w-4" />
          Edit
        </button>
        <ConfirmForm
          action={deleteCustomerAction.bind(null, customer.id)}
          message={`Delete ${customer.name} and all entries? This cannot be undone.`}
        >
          <button type="submit" className="btn-danger btn-sm">
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </ConfirmForm>
      </div>

      {editing ? (
        <Drawer title="Edit customer" onClose={() => setEditing(false)}>
          <CustomerForm
            customer={customer}
            onDone={() => {
              setEditing(false);
              router.refresh();
            }}
          />
        </Drawer>
      ) : null}
    </>
  );
}
