import type { Collection, Db } from "mongodb";
import type { Locale } from "@/i18n/routing";

export type Position = [longitude: number, latitude: number];

/** One taxi route in one direction. The slug is the _id, so URLs and fare reports can use it. */
export interface RouteDoc {
  _id: string;
  origin: string;
  destination: string;
  via: string | null;
  /** The town or city the route is in. */
  area: string;
  lengthKm: number | null;
  path: Position[];
  source: "city-of-cape-town" | "community";
  createdAt: Date;
  /** Hashed device id of whoever added a community route. */
  createdBy?: string;
}

/** What one passenger paid on one day. Holds no name, phone number or location. */
export interface FareReportDoc {
  /** Made by the phone, so sending the same report twice stores it once. */
  _id: string;
  routeId: string;
  fareCents: number;
  /** YYYY-MM-DD */
  travelledOn: string;
  deviceHash: string;
  locale: Locale;
  createdAt: Date;
}

export function routesCollection(db: Db): Collection<RouteDoc> {
  return db.collection<RouteDoc>("routes");
}

export function fareReportsCollection(db: Db): Collection<FareReportDoc> {
  return db.collection<FareReportDoc>("fareReports");
}

/** Safe to run many times. `make load` runs it, so a new database is always set up. */
export async function ensureIndexes(db: Db): Promise<void> {
  await fareReportsCollection(db).createIndexes([
    { key: { deviceHash: 1, routeId: 1, travelledOn: 1 }, unique: true },
    { key: { routeId: 1, travelledOn: -1 } },
  ]);
}
