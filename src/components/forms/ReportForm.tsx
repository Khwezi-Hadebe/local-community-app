"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { saveForLater, sendReport } from "@/lib/client/offlineReports";
import { FareFields } from "./FareFields";
import { FormMessage, type FormError } from "./FormMessage";
import { readFare } from "./readFare";

type Status = "idle" | "sending" | "sent" | "saved";

interface ReportFormProps {
  routeId: string;
  today: string;
}

export function ReportForm({ routeId, today }: ReportFormProps) {
  const t = useTranslations("Report");
  const locale = useLocale();
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<FormError | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fare = readFare(new FormData(form));
    if (!fare) {
      setError("invalid_fare");
      return;
    }

    setError(null);
    setStatus("sending");
    const report = { reportId: crypto.randomUUID(), routeId, locale, ...fare };
    const result = await sendReport(report);

    if (result.ok) {
      setStatus("sent");
      form.reset();
      router.refresh();
    } else if (result.error === "offline") {
      saveForLater(report);
      setStatus("saved");
      form.reset();
    } else {
      setStatus("idle");
      setError(result.error);
    }
  }

  const success = status === "sent" || status === "saved" ? t(status) : null;
  return (
    <form className="card stack" onSubmit={handleSubmit}>
      <h2>{t("heading")}</h2>
      <div className="field-row">
        <FareFields today={today} />
      </div>
      <button type="submit" className="button" disabled={status === "sending"}>
        {status === "sending" ? t("sending") : t("submit")}
      </button>
      <FormMessage error={error} success={success} />
    </form>
  );
}
