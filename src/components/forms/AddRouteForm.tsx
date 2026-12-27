"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { useRouter } from "@/i18n/navigation";
import { callApi } from "@/lib/client/api";
import { FareFields } from "./FareFields";
import { FormMessage, type FormError } from "./FormMessage";
import { readFare } from "./readFare";

const PLACE_FIELDS = ["origin", "destination", "area"] as const;

export function AddRouteForm({ today }: { today: string }) {
  const t = useTranslations("AddRoute");
  const report = useTranslations("Report");
  const locale = useLocale();
  const router = useRouter();
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<FormError | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fare = readFare(form);
    if (!fare) {
      setError("invalid_fare");
      return;
    }

    setError(null);
    setIsSending(true);
    const places = Object.fromEntries(PLACE_FIELDS.map((name) => [name, form.get(name)]));
    const result = await callApi<{ routeId: string }>("POST", "/api/routes", {
      reportId: crypto.randomUUID(),
      ...places,
      ...fare,
      locale,
    });
    if (result.ok) {
      router.push(`/routes/${result.data.routeId}`);
    } else {
      setError(result.error);
      setIsSending(false);
    }
  }

  return (
    <form className="card stack" onSubmit={handleSubmit}>
      {PLACE_FIELDS.map((name) => (
        <div key={name} className="field">
          <label htmlFor={name}>{t(name)}</label>
          <input
            id={name}
            name={name}
            placeholder={t(`${name}Example`)}
            minLength={2}
            maxLength={60}
            autoComplete="off"
            required
          />
        </div>
      ))}
      <div className="field-row">
        <FareFields today={today} />
      </div>
      <button type="submit" className="button" disabled={isSending}>
        {isSending ? report("sending") : t("submit")}
      </button>
      <FormMessage error={error} />
    </form>
  );
}
