import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { inject, vi } from "vitest";
import { ensureIndexes } from "@/lib/db/collections";
import { getDb } from "@/lib/db/client";
import { cityRoutesSchema, importCityRoutes } from "@/lib/routes/importRoutes";
import { upsertRoutes } from "@/lib/routes/routeRepository";

/** Points the app's own database client at an empty database on the test server. */
export async function createTestDb() {
  vi.stubEnv("MONGODB_URI", inject("mongoUri"));
  vi.stubEnv("MONGODB_DB", `test_${randomUUID().slice(0, 8)}`);
  vi.stubEnv("DEVICE_HASH_SECRET", "test-secret-that-is-32-characters-long");
  const db = getDb();
  await ensureIndexes(db);
  return db;
}

/** Loads the committed sample of real City of Cape Town routes. */
export async function loadSampleRoutes() {
  const file = readFileSync("tests/fixtures/taxi-routes.sample.geojson", "utf8");
  const { routes } = importCityRoutes(cityRoutesSchema.parse(JSON.parse(file)), new Date());
  await upsertRoutes(getDb(), routes);
  return routes;
}
