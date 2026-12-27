import { getTranslations } from "next-intl/server";
import { getDb } from "@/lib/db/client";
import { listRecentlyReported } from "@/lib/routes/routeRepository";
import { RouteList } from "./RouteList";

const ROUTES_SHOWN = 6;

export async function RecentRoutes() {
  const t = await getTranslations("Recent");
  const routes = await listRecentlyReported(getDb(), ROUTES_SHOWN);
  return (
    <section className="stack">
      <h2>{t("heading")}</h2>
      {routes.length > 0 ? <RouteList routes={routes} /> : <p className="card">{t("empty")}</p>}
    </section>
  );
}
