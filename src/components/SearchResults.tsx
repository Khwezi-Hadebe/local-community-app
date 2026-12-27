import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getDb } from "@/lib/db/client";
import { MAX_RESULTS, searchRoutes, type RouteSearch } from "@/lib/routes/routeRepository";
import { RouteList } from "./RouteList";

export async function SearchResults({ search }: { search: RouteSearch }) {
  const t = await getTranslations("Search");
  const nav = await getTranslations("Nav");
  const routes = await searchRoutes(getDb(), search);

  if (routes.length === 0) {
    return (
      <section className="card stack">
        <h2>{t("emptyTitle")}</h2>
        <p>{t("emptyText")}</p>
        <Link href="/add" className="button button-secondary">
          {nav("add")}
        </Link>
      </section>
    );
  }
  return (
    <section className="stack">
      <h2>{t("results", { count: routes.length })}</h2>
      {routes.length === MAX_RESULTS && (
        <p className="muted">{t("tooMany", { count: MAX_RESULTS })}</p>
      )}
      <RouteList routes={routes} />
    </section>
  );
}
