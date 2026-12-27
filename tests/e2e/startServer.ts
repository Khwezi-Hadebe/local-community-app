/** Starts the production build against a temporary MongoDB holding the sample routes. */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { MongoMemoryServer } from "mongodb-memory-server";
import { closeDb, getDb } from "../../src/lib/db/client";
import { ensureIndexes } from "../../src/lib/db/collections";
import { cityRoutesSchema, importCityRoutes } from "../../src/lib/routes/importRoutes";
import { upsertRoutes } from "../../src/lib/routes/routeRepository";

const port = process.argv[2] ?? "3100";
const mongo = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongo.getUri();
process.env.MONGODB_DB = "e2e";
process.env.DEVICE_HASH_SECRET = "e2e-secret-that-is-32-characters-long";

const sample = readFileSync("tests/fixtures/taxi-routes.sample.geojson", "utf8");
await ensureIndexes(getDb());
await upsertRoutes(
  getDb(),
  importCityRoutes(cityRoutesSchema.parse(JSON.parse(sample)), new Date()).routes,
);
await closeDb();

const app = spawn("node_modules/.bin/next", ["start", "-p", port], { stdio: "inherit" });
process.on("SIGTERM", async () => {
  app.kill();
  await mongo.stop();
  process.exit(0);
});
