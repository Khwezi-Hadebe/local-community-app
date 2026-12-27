import { useLocale, useTranslations } from "next-intl";
import { formatDay } from "@/lib/dates";
import type { Confidence, FareSummary } from "@/lib/fares/fareSummary";
import { formatRand } from "@/lib/fares/money";
import styles from "./FareSummaryCard.module.css";

const CONFIDENCE_LABELS = {
  low: "confidenceLow",
  medium: "confidenceMedium",
  high: "confidenceHigh",
} as const satisfies Record<Confidence, string>;

export function FareSummaryCard({ summary }: { summary: FareSummary | undefined }) {
  const t = useTranslations("Route");
  const locale = useLocale();

  if (!summary) {
    return (
      <section className={styles.panel}>
        <h2>{t("noFare")}</h2>
        <p>{t("noFareText")}</p>
      </section>
    );
  }

  const { lowCents, highCents } = summary;
  const range =
    lowCents === highCents
      ? t("sameFare", { fare: formatRand(lowCents) })
      : t("range", { low: formatRand(lowCents), high: formatRand(highCents) });
  const lastTrip = formatDay(summary.lastTravelledOn, locale);

  return (
    <section className={styles.panel}>
      <h2>{t("typicalFare")}</h2>
      <p className={styles.fare}>{formatRand(summary.typicalCents)}</p>
      <p className={styles.confidence}>{t(CONFIDENCE_LABELS[summary.confidence])}</p>
      <p>{range}</p>
      <p>
        {t("passengers", { count: summary.reportCount })}. {t("lastTrip", { date: lastTrip })}.
      </p>
    </section>
  );
}
