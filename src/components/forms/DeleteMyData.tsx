"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { callApi } from "@/lib/client/api";
import { FormMessage, type FormError } from "./FormMessage";

export function DeleteMyData() {
  const t = useTranslations("About");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleted, setDeleted] = useState<number | null>(null);
  const [error, setError] = useState<FormError | null>(null);

  async function handleDelete() {
    setError(null);
    setIsDeleting(true);
    const result = await callApi<{ deletedReports: number }>("DELETE", "/api/my-data");
    if (result.ok) setDeleted(result.data.deletedReports);
    else setError(result.error);
    setIsDeleting(false);
  }

  return (
    <div className="stack">
      <button
        type="button"
        className="button button-secondary"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        {isDeleting ? t("deleting") : t("deleteButton")}
      </button>
      <FormMessage
        error={error}
        success={deleted === null ? null : t("deleted", { count: deleted })}
      />
    </div>
  );
}
