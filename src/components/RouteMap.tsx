import { useTranslations } from "next-intl";
import type { RouteDoc } from "@/lib/db/collections";
import { routeShape } from "@/lib/routes/routeShape";
import styles from "./RouteMap.module.css";

const WIDTH = 480;
const HEIGHT = 300;
const PADDING = 36;

/** Draws the route as a line. No map tiles, so it costs almost no data and works offline. */
export function RouteMap({ route }: { route: RouteDoc }) {
  const t = useTranslations("Route");
  const shape = routeShape(route.path, WIDTH, HEIGHT, PADDING);
  if (!shape) return null;

  const { origin, destination } = route;
  return (
    <figure className={`card ${styles.map}`}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={t("map", { origin, destination })}
      >
        <path d={shape.line} className={styles.casing} />
        <path d={shape.line} className={styles.line} />
        <circle cx={shape.start[0]} cy={shape.start[1]} r="9" className={styles.start} />
        <circle cx={shape.end[0]} cy={shape.end[1]} r="9" className={styles.end} />
      </svg>
      <figcaption className={styles.legend}>
        <span className={styles.startLabel}>{origin}</span>
        <span className={styles.endLabel}>{destination}</span>
      </figcaption>
    </figure>
  );
}
