"use client";

import { useActionState, useEffect } from "react";
import { Archive, ArchiveRestore, Trash2 } from "lucide-react";
import {
  archiveProductAction,
  deleteProductAction,
  type ProductState,
} from "@/lib/actions/products";

const initial: ProductState = {};

export default function ProductActions({
  product,
  onDone,
}: {
  product: { id: string; name: string; archived: boolean };
  onDone: () => void;
}) {
  const archive = archiveProductAction.bind(null, product.id, !product.archived);
  const remove = deleteProductAction.bind(null, product.id);
  const [archiveState, archiveFormAction, archiving] = useActionState(archive, initial);
  const [deleteState, deleteFormAction, deleting] = useActionState(remove, initial);

  useEffect(() => {
    if (archiveState.saved || deleteState.saved) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [archiveState.savedAt, deleteState.savedAt]);

  const error = archiveState.error ?? deleteState.error;

  return (
    <div className="mt-6 space-y-3 border-t border-line pt-5">
      {error ? (
        <p className="tick-enter rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <form action={archiveFormAction} className="flex-1">
          <button type="submit" className="btn-secondary w-full" disabled={archiving || deleting}>
            {product.archived ? (
              <>
                <ArchiveRestore className="h-4 w-4" />
                {archiving ? "Restoring..." : "Restore product"}
              </>
            ) : (
              <>
                <Archive className="h-4 w-4" />
                {archiving ? "Archiving..." : "Archive product"}
              </>
            )}
          </button>
        </form>
        <form
          action={deleteFormAction}
          onSubmit={(e) => {
            if (!window.confirm(`Delete ${product.name}? Past sales of this product stay in the records.`)) {
              e.preventDefault();
            }
          }}
        >
          <button
            type="submit"
            className="btn-danger"
            disabled={archiving || deleting}
            aria-label={`Delete ${product.name}`}
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </form>
      </div>
    </div>
  );
}
