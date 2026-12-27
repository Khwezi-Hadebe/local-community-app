/** Cleans the downloaded routes and loads them into MongoDB. Safe to run again. */
import { readFile } from "node:fs/promises";
import { closeDb, getDb } from "../src/lib/db/client";
import { ensureIndexes } from "../src/lib/db/collections";
import { cityRoutesSchema, importCityRoutes } from "../src/lib/routes/importRoutes";
import { listPlaces, upsertRoutes } from "../src/lib/routes/routeRepository";
import { CITY_ROUTES_FILE } from "./paths";

const file = process.argv[2] ?? CITY_ROUTES_FILE;
const data = cityRoutesSchema.parse(JSON.parse(await readFile(file, "utf8")));
const { routes, skipped } = importCityRoutes(data, new Date());

try {
  const db = getDb();
  await ensureIndexes(db);
  await upsertRoutes(db, routes);
  const places = await listPlaces(db);
  console.log(`Read ${data.features.length} features from ${file}`);
  console.log(
    `Skipped: ${skipped.missingPlace} with no start or end name, ` +
      `${skipped.sameStartAndEnd} starting and ending at one place, ${skipped.duplicate} duplicates`,
  );
  console.log(
    `Loaded ${routes.length} routes between ${places.length} places into ${db.databaseName}`,
  );
} finally {
  await closeDb();
}
