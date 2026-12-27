import Form from "next/form";
import { useLocale, useTranslations } from "next-intl";
import type { RouteSearch } from "@/lib/routes/routeRepository";
import styles from "./SearchForm.module.css";

interface SearchFormProps {
  places: string[];
  search: RouteSearch;
}

/** A plain GET form, so a search has its own link and works before JavaScript loads. */
export function SearchForm({ places, search }: SearchFormProps) {
  const t = useTranslations("Search");
  const locale = useLocale();
  return (
    <Form action={`/${locale}`} prefetch={false} role="search" className={styles.form}>
      <div className="field">
        <label htmlFor="from">{t("from")}</label>
        <input
          id="from"
          name="from"
          list="places"
          key={`from-${search.from}`}
          defaultValue={search.from}
          placeholder={t("fromExample")}
          maxLength={60}
          autoComplete="off"
        />
      </div>
      <div className="field">
        <label htmlFor="to">{t("to")}</label>
        <input
          id="to"
          name="to"
          list="places"
          key={`to-${search.to}`}
          defaultValue={search.to}
          placeholder={t("toExample")}
          maxLength={60}
          autoComplete="off"
        />
      </div>
      <button type="submit" className="button">
        {t("submit")}
      </button>
      <datalist id="places">
        {places.map((place) => (
          <option key={place} value={place} />
        ))}
      </datalist>
    </Form>
  );
}
