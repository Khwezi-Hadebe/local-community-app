import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "*.spec.ts",
  timeout: 20_000,
  // The tests share one database, but each one uses a different route.
  fullyParallel: true,
  workers: 3,
  use: {
    ...devices["Pixel 7"],
    baseURL: `http://localhost:${PORT}`,
    // Uses the Chrome that is already installed, so there is no browser to download.
    channel: "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: `tsx tests/e2e/startServer.ts ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    timeout: 30_000,
    gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
  },
});
