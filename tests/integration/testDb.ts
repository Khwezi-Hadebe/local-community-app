import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { inject, vi } from "vitest";
import { getDb } from "@/lib/db/client";
import { cityRoutesSchema, importCityRoutes } from "@/lib/routes/importRoutes";
import { upsertRoutes } from "@/lib/routes/routeRepository";

/** Points the app's own database client at an empty database on the test server. */
export function useTestDb() {
  vi.stubEnv("MONGODB_URI", inject("mongoUri"));
  vi.stubEnv("MONGODB_DB", `test_${randomUUID().slice(0, 8)}`);
  return getDb();
}

/** Loads the committed sample of real City of Cape Town routes. */
export async function loadSampleRoutes() {
  const file = readFileSync("tests/fixtures/taxi-routes.sample.geojson", "utf8");
  const { routes } = importCityRoutes(cityRoutesSchema.parse(JSON.parse(file)), new Date());
  await upsertRoutes(getDb(), routes);
  return routes;
}
