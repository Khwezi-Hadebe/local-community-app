import type { Collection, Db } from "mongodb";

export type Position = [longitude: number, latitude: number];

/** One taxi route in one direction. The slug is the _id, so URLs and fare reports can use it. */
export interface RouteDoc {
  _id: string;
  origin: string;
  destination: string;
  via: string | null;
  lengthKm: number | null;
  path: Position[];
  source: "city-of-cape-town" | "community";
  createdAt: Date;
}

export function routesCollection(db: Db): Collection<RouteDoc> {
  return db.collection<RouteDoc>("routes");
}
