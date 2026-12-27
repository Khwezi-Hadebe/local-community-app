import { MongoClient, type Db } from "mongodb";
import { getDatabaseConfig } from "../config";

// Kept on globalThis so hot reloads in development reuse one connection pool.
const cache = globalThis as { mongoClient?: MongoClient };

/** The app's database. The driver connects on first use and reconnects after a dropped link. */
export function getDb(): Db {
  const { uri, name } = getDatabaseConfig();
  cache.mongoClient ??= new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 5_000 });
  return cache.mongoClient.db(name);
}

/** Scripts call this so the process can exit. The web server keeps its pool open. */
export async function closeDb(): Promise<void> {
  await cache.mongoClient?.close();
  cache.mongoClient = undefined;
}
