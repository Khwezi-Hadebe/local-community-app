import { useTranslations } from "next-intl";
import type { RouteListItem } from "@/lib/routes/routeRepository";

/** One line of small print: via, distance, town and who added the route. */
export function RouteFacts({ route }: { route: RouteListItem }) {
  const t = useTranslations("Route");
  const facts = [
    route.via && t("via", { via: route.via }),
    route.lengthKm && t("distance", { km: route.lengthKm }),
    route.area,
    route.source === "community" && t("community"),
  ].filter(Boolean);
  return <span className="muted">{facts.join(" · ")}</span>;
}
