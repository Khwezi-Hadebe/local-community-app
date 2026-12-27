import { getDb } from "@/lib/db/client";
import { getFareSummaries } from "@/lib/fares/fareRepository";
import type { RouteListItem } from "@/lib/routes/routeRepository";
import { RouteCard } from "./RouteCard";
import styles from "./RouteList.module.css";

export async function RouteList({ routes }: { routes: RouteListItem[] }) {
  const summaries = await getFareSummaries(
    getDb(),
    routes.map((route) => route._id),
  );
  return (
    <ul className={styles.list}>
      {routes.map((route) => (
        <RouteCard key={route._id} route={route} summary={summaries.get(route._id)} />
      ))}
    </ul>
  );
}
