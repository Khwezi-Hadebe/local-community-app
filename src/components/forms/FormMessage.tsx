import { useTranslations } from "next-intl";
import type { ApiErrorCode } from "@/lib/api/errors";
import { MAX_FARE_CENTS, MIN_FARE_CENTS } from "@/lib/fares/limits";
import { formatRand } from "@/lib/fares/money";

export type FormError = ApiErrorCode | "offline" | "invalid_fare";

interface FormMessageProps {
  error?: FormError | null;
  success?: string | null;
}

/** Always on the page, so screen readers announce the text when it appears. */
export function FormMessage({ error, success }: FormMessageProps) {
  const t = useTranslations("Errors");
  const limits = { min: formatRand(MIN_FARE_CENTS), max: formatRand(MAX_FARE_CENTS) };
  return (
    <div role="status">
      {error && <p className="message message-error">{t(error, limits)}</p>}
      {!error && success && <p className="message">{success}</p>}
    </div>
  );
}
