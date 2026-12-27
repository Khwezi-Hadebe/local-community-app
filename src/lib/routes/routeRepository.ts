import type { Db, Filter } from "mongodb";
import { routesCollection, type RouteDoc } from "../db/collections";
import { fixSpelling } from "./placeNames";

export type RouteListItem = Omit<RouteDoc, "path">;

export interface RouteSearch {
  from: string;
  to: string;
}

const MAX_RESULTS = 40;

/** Adds or updates routes by slug, so loading twice is safe and fare reports stay linked. */
export async function upsertRoutes(db: Db, routes: RouteDoc[]): Promise<void> {
  await routesCollection(db).bulkWrite(
    routes.map(({ _id, createdAt, ...fields }) => ({
      updateOne: {
        filter: { _id },
        update: { $set: fields, $setOnInsert: { createdAt } },
        upsert: true,
      },
    })),
  );
}

export async function findRoute(db: Db, slug: string): Promise<RouteDoc | null> {
  return routesCollection(db).findOne({ _id: slug });
}

/** Every place name that starts or ends a route, for the search suggestions. */
export async function listPlaces(db: Db): Promise<string[]> {
  const [origins, destinations] = await Promise.all([
    routesCollection(db).distinct("origin"),
    routesCollection(db).distinct("destination"),
  ]);
  return [...new Set([...origins, ...destinations])].sort((a, b) => a.localeCompare(b));
}

/** Matches the start of any word, so "site b" finds "Khayelitsha (Site B)". */
function placePattern(query: string): RegExp {
  const escaped = fixSpelling(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}`, "i");
}

function searchFilter(from: string, to: string): Filter<RouteDoc> {
  if (from && to) {
    const [start, end] = [placePattern(from), placePattern(to)];
    return {
      $or: [
        { origin: start, destination: end },
        { origin: end, destination: start },
      ],
    };
  }
  const place = placePattern(from || to);
  return { $or: [{ origin: place }, { destination: place }] };
}

/** Lower is better: right direction first, then exact place names. */
function rank(route: RouteListItem, from: string, to: string): number {
  const isExact = (name: string, query: string) => name.toUpperCase() === fixSpelling(query);
  const wrongDirection =
    (from && !placePattern(from).test(route.origin)) ||
    (to && !placePattern(to).test(route.destination));
  return (
    (wrongDirection ? 4 : 0) +
    (from && !isExact(route.origin, from) ? 1 : 0) +
    (to && !isExact(route.destination, to) ? 1 : 0)
  );
}

/**
 * Finds routes between two places in either direction, because the City often lists only one.
 * With one place given, finds every route that starts or ends there.
 */
export async function searchRoutes(db: Db, search: RouteSearch): Promise<RouteListItem[]> {
  const from = search.from.trim();
  const to = search.to.trim();
  if (!from && !to) return [];

  // About a thousand small documents, so ranking in memory is simpler than a search index.
  const matches = await routesCollection(db)
    .find<RouteListItem>(searchFilter(from, to), { projection: { path: 0 } })
    .sort({ origin: 1, destination: 1, via: 1 })
    .toArray();
  return matches.sort((a, b) => rank(a, from, to) - rank(b, from, to)).slice(0, MAX_RESULTS);
}
