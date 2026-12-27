import { useTranslations } from "next-intl";
import { addDays } from "@/lib/dates";
import { MAX_REPORT_AGE_DAYS } from "@/lib/fares/fareSummary";

/** The fare and date inputs, shared by the report form and the add route form. */
export function FareFields({ today }: { today: string }) {
  const t = useTranslations("Report");
  return (
    <>
      <div className="field">
        <label htmlFor="fare">{t("fare")}</label>
        <input
          id="fare"
          name="fare"
          inputMode="decimal"
          placeholder={t("fareExample")}
          autoComplete="off"
          required
        />
      </div>
      <div className="field">
        <label htmlFor="travelledOn">{t("date")}</label>
        <input
          id="travelledOn"
          name="travelledOn"
          type="date"
          defaultValue={today}
          min={addDays(today, -MAX_REPORT_AGE_DAYS)}
          max={today}
          required
        />
      </div>
    </>
  );
}
