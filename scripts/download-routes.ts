/** Downloads the City of Cape Town's "Taxi Routes" open data layer as GeoJSON. */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { cityRoutesSchema, type CityRoutes } from "../src/lib/routes/importRoutes";
import { CITY_ROUTES_FILE } from "./paths";

const LAYER_URL =
  "https://citymaps.capetown.gov.za/agsext/rest/services/Theme_Based/ODP_SPLIT_6/FeatureServer/11/query";
const ATTEMPTS = 3;
const MIN_EXPECTED_ROUTES = 1_000;

const query = new URLSearchParams({
  where: "1=1",
  outFields: "ORGN,DSTN,Shape__Length",
  outSR: "4326",
  geometryPrecision: "5", // about one metre
  maxAllowableOffset: "0.0003", // simplify lines to about 30 m: enough for a small route drawing
  f: "geojson",
});

async function fetchRoutes(): Promise<CityRoutes> {
  const response = await fetch(`${LAYER_URL}?${query}`, { signal: AbortSignal.timeout(60_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  // The server can answer 200 with an error body, so the shape is checked before saving.
  const data = cityRoutesSchema.parse(await response.json());
  if (data.features.length < MIN_EXPECTED_ROUTES) {
    throw new Error(`only ${data.features.length} routes returned`);
  }
  return data;
}

async function fetchWithRetry(): Promise<CityRoutes> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fetchRoutes();
    } catch (error) {
      if (attempt === ATTEMPTS) throw error;
      console.warn(`Attempt ${attempt} failed (${String(error).slice(0, 200)}). Trying again.`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 2_000));
    }
  }
}

const data = await fetchWithRetry();
await mkdir(dirname(CITY_ROUTES_FILE), { recursive: true });
await writeFile(CITY_ROUTES_FILE, JSON.stringify(data));
console.log(`Saved ${data.features.length} routes to ${CITY_ROUTES_FILE}`);
