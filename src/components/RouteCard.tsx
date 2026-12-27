import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { FareSummary } from "@/lib/fares/fareSummary";
import { formatRand } from "@/lib/fares/money";
import type { RouteListItem } from "@/lib/routes/routeRepository";
import styles from "./RouteCard.module.css";
import { RouteFacts } from "./RouteFacts";

interface RouteCardProps {
  route: RouteListItem;
  summary: FareSummary | undefined;
}

export function RouteCard({ route, summary }: RouteCardProps) {
  const t = useTranslations("Route");
  return (
    <li>
      {/* No prefetch: a list of 40 routes should not use up someone's data. */}
      <Link href={`/routes/${route._id}`} prefetch={false} className={`card ${styles.card}`}>
        <span className={styles.places}>
          <span className={styles.origin}>{route.origin}</span>
          <span className={styles.destination}>{route.destination}</span>
          <RouteFacts route={route} />
        </span>
        {summary ? (
          <span className={styles.fare}>
            {formatRand(summary.typicalCents)}
            <span className={styles.count}>{t("passengers", { count: summary.reportCount })}</span>
          </span>
        ) : (
          <span className={styles.noFare}>{t("noFare")}</span>
        )}
      </Link>
    </li>
  );
}
