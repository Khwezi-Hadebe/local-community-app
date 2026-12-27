import { z } from "zod";
import type { Position, RouteDoc } from "../db/collections";
import { parsePlace } from "./placeNames";
import { routeSlug } from "./slug";

/** Every route in the City's layer starts or ends in the Cape Town area. */
export const DEFAULT_AREA = "Cape Town";

const positionSchema = z.tuple([z.number(), z.number()]);

/** The parts of the City's GeoJSON download that the app uses. */
export const cityRoutesSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(
    z.object({
      properties: z.object({
        ORGN: z.string(),
        DSTN: z.string(),
        Shape__Length: z.number().positive(),
      }),
      geometry: z.object({ type: z.literal("LineString"), coordinates: z.array(positionSchema) }),
    }),
  ),
});

export type CityRoutes = z.infer<typeof cityRoutesSchema>;

export interface ImportResult {
  routes: RouteDoc[];
  skipped: { missingPlace: number; sameStartAndEnd: number; duplicate: number };
}

/**
 * Turns the City's features into clean, unique routes. When the same route was drawn more than
 * once, the shortest drawing is kept.
 */
export function importCityRoutes(data: CityRoutes, importedAt: Date): ImportResult {
  const routes = new Map<string, RouteDoc>();
  const skipped = { missingPlace: 0, sameStartAndEnd: 0, duplicate: 0 };

  for (const { properties, geometry } of data.features) {
    const origin = parsePlace(properties.ORGN);
    const destination = parsePlace(properties.DSTN);
    if (!origin || !destination) {
      skipped.missingPlace += 1;
      continue;
    }
    if (origin.name === destination.name) {
      skipped.sameStartAndEnd += 1;
      continue;
    }

    const via = [origin.via, destination.via].filter(Boolean).join(", ") || null;
    const names = { origin: origin.name, destination: destination.name, via };
    const route: RouteDoc = {
      _id: routeSlug(names),
      ...names,
      area: DEFAULT_AREA,
      lengthKm: Math.round(properties.Shape__Length / 100) / 10,
      path: geometry.coordinates as Position[],
      source: "city-of-cape-town",
      createdAt: importedAt,
    };

    const existing = routes.get(route._id);
    if (existing) skipped.duplicate += 1;
    if (!existing || (route.lengthKm ?? 0) < (existing.lengthKm ?? 0)) routes.set(route._id, route);
  }
  return { routes: [...routes.values()], skipped };
}
