/** Runs a real MongoDB server for development, without installing MongoDB or Docker. */
import { mkdir } from "node:fs/promises";
import { MongoMemoryServer } from "mongodb-memory-server";

const DATA_DIR = "data/mongo";
const PORT = 27017;

await mkdir(DATA_DIR, { recursive: true });
const server = await MongoMemoryServer.create({
  instance: { port: PORT, dbPath: DATA_DIR, storageEngine: "wiredTiger" },
});
console.log(`MongoDB is running on mongodb://127.0.0.1:${PORT} (data in ${DATA_DIR}).`);
console.log("Leave this terminal open. Press Ctrl+C to stop.");

const stop = async () => {
  await server.stop({ doCleanup: false });
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
