import { z } from "zod";

const databaseSchema = z.object({
  MONGODB_URI: z
    .string()
    .regex(/^mongodb(\+srv)?:\/\//, "must start with mongodb:// or mongodb+srv://"),
  MONGODB_DB: z.string().min(1),
});

const deviceSchema = z.object({
  DEVICE_HASH_SECRET: z.string().min(32, "needs at least 32 characters"),
});

/** Validates environment variables and names the bad ones, without printing their values. */
function parseEnv<T extends z.ZodType>(schema: T): z.infer<T> {
  const result = schema.safeParse(process.env);
  if (result.success) return result.data;
  const problems = result.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`);
  throw new Error(`Invalid configuration, check .env. ${problems.join("; ")}`);
}

/** A database with this ending holds made-up fares, and the app says so on every page. */
export const DEMO_SUFFIX = "_demo";

export function getDatabaseConfig() {
  const env = parseEnv(databaseSchema);
  return { uri: env.MONGODB_URI, name: env.MONGODB_DB };
}

export function isDemoDatabase(): boolean {
  return getDatabaseConfig().name.endsWith(DEMO_SUFFIX);
}

export function getDeviceHashSecret(): string {
  return parseEnv(deviceSchema).DEVICE_HASH_SECRET;
}
