"use client";

import { useTranslations } from "next-intl";
import { Notice } from "@/components/Notice";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations("Errors");
  return (
    <Notice heading={t("pageHeading")} text={t("pageText")}>
      <button type="button" className="button" onClick={reset}>
        {t("retry")}
      </button>
    </Notice>
  );
}
