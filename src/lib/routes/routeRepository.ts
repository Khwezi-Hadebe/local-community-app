import type { Db, Filter } from "mongodb";
import { fareReportsCollection, routesCollection, type RouteDoc } from "../db/collections";
import { DEFAULT_AREA } from "./importRoutes";
import { fixSpelling } from "./placeNames";
import { routeSlug, slugify } from "./slug";

export type RouteListItem = Omit<RouteDoc, "path">;

export interface RouteSearch {
  from: string;
  to: string;
}

export const MAX_RESULTS = 40;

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

const MAX_NEW_ROUTES_PER_DAY = 5;

export interface NewRoute {
  origin: string;
  destination: string;
  area: string;
}

/**
 * Adds a route typed in by a passenger, or returns the existing one with the same name. Returns
 * null when the device has reached its daily limit.
 */
export async function addCommunityRoute(
  db: Db,
  { origin, destination, area }: NewRoute,
  deviceHash: string,
  now = new Date(),
): Promise<string | null> {
  const routes = routesCollection(db);
  const names = { origin, destination, via: null };
  // Two towns can both have a "Town to Mall" route, so the slug includes the area.
  const inDefaultArea = area.toLowerCase() === DEFAULT_AREA.toLowerCase();
  const _id = routeSlug(names) + (inDefaultArea ? "" : `-${slugify(area)}`);
  if (await findRoute(db, _id)) return _id;

  const yesterday = new Date(now.getTime() - 86_400_000);
  const recent = await routes.countDocuments({
    createdBy: deviceHash,
    createdAt: { $gt: yesterday },
  });
  if (recent >= MAX_NEW_ROUTES_PER_DAY) return null;

  await routes.insertOne({
    _id,
    ...names,
    area,
    lengthKm: null,
    path: [],
    source: "community",
    createdAt: now,
    createdBy: deviceHash,
  });
  return _id;
}

/** Routes with the latest reports first, for the home page. */
export async function listRecentlyReported(db: Db, limit: number): Promise<RouteListItem[]> {
  return fareReportsCollection(db)
    .aggregate<RouteListItem>([
      { $group: { _id: "$routeId", latest: { $max: "$createdAt" } } },
      { $sort: { latest: -1 } },
      { $limit: limit },
      { $lookup: { from: "routes", localField: "_id", foreignField: "_id", as: "route" } },
      { $replaceWith: { $first: "$route" } },
      { $project: { path: 0 } },
    ])
    .toArray();
}

/** Removes a community route with its reports. Returns false if there is no such route. */
export async function removeCommunityRoute(db: Db, slug: string): Promise<boolean> {
  const { deletedCount } = await routesCollection(db).deleteOne({ _id: slug, source: "community" });
  if (deletedCount === 0) return false;
  await fareReportsCollection(db).deleteMany({ routeId: slug });
  return true;
}
