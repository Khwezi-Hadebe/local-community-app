"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import styles from "./LanguageSwitcher.module.css";

const LANGUAGE_NAMES: Record<Locale, string> = { zu: "isiZulu", en: "English" };

/** Links to the same page, with the same search, in the other language. */
export function LanguageSwitcher() {
  const t = useTranslations("Nav");
  const current = useLocale();
  const pathname = usePathname();
  const query = Object.fromEntries(useSearchParams());

  return (
    <div className={styles.switcher} role="group" aria-label={t("language")}>
      {routing.locales.map((locale) => (
        <Link
          key={locale}
          href={{ pathname, query }}
          locale={locale}
          lang={locale}
          prefetch={false}
          aria-current={locale === current ? "true" : undefined}
          className={styles.option}
        >
          {LANGUAGE_NAMES[locale]}
        </Link>
      ))}
    </div>
  );
}
