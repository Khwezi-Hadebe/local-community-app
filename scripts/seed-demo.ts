/**
 * Fills a separate "_demo" database with made-up fares, for screenshots and trying the app out.
 * The app shows a "demo" banner on any database with this ending, so nobody mistakes the numbers
 * for real ones. The real database is never touched.
 */
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { DEMO_SUFFIX, getDatabaseConfig } from "../src/lib/config";
import { addDays, todayInSouthAfrica } from "../src/lib/dates";
import { closeDb, getDb } from "../src/lib/db/client";
import { ensureIndexes, fareReportsCollection, type RouteDoc } from "../src/lib/db/collections";
import { cityRoutesSchema, importCityRoutes } from "../src/lib/routes/importRoutes";
import { upsertRoutes } from "../src/lib/routes/routeRepository";
import { CITY_ROUTES_FILE } from "./paths";

/** Route slug and how many made-up passengers report on it. */
const DEMO_REPORTS: Record<string, number> = {
  "khayelitsha-to-bellville": 8,
  "khayelitsha-to-wynberg": 3,
  "nyanga-to-cape-town": 9,
  "gugulethu-to-claremont": 5,
  "bellville-to-durbanville": 2,
  "langa-to-cape-town": 7,
};

/** An invented rule: R10 plus 40 cents a kilometre, with a small spread between passengers. */
function demoFareCents(route: RouteDoc, passenger: number): number {
  const base = 10 + Math.round((route.lengthKm ?? 10) * 0.4);
  return (base + (passenger % 3) - 1) * 100;
}

const { name } = getDatabaseConfig();
if (!name.endsWith(DEMO_SUFFIX)) process.env.MONGODB_DB = `${name}${DEMO_SUFFIX}`;

try {
  const db = getDb();
  await db.dropDatabase();
  await ensureIndexes(db);
  const data = cityRoutesSchema.parse(JSON.parse(await readFile(CITY_ROUTES_FILE, "utf8")));
  const { routes } = importCityRoutes(data, new Date());
  await upsertRoutes(db, routes);

  const today = todayInSouthAfrica();
  const reports = routes.flatMap((route) =>
    Array.from({ length: DEMO_REPORTS[route._id] ?? 0 }, (_, passenger) => ({
      _id: randomUUID(),
      routeId: route._id,
      fareCents: demoFareCents(route, passenger),
      travelledOn: addDays(today, -passenger),
      deviceHash: `demo-${passenger}`,
      locale: passenger % 2 ? ("en" as const) : ("zu" as const),
      createdAt: new Date(),
    })),
  );
  await fareReportsCollection(db).insertMany(reports);
  console.log(`Created ${db.databaseName} with ${reports.length} made-up reports.`);
} finally {
  await closeDb();
}
