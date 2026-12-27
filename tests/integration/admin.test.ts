import { randomUUID } from "node:crypto";
import type { Db } from "mongodb";
import { beforeEach, expect, it } from "vitest";
import { fareReportsCollection } from "@/lib/db/collections";
import { addCommunityRoute, findRoute, removeCommunityRoute } from "@/lib/routes/routeRepository";
import { getUsageStats } from "@/lib/usageStats";
import { createTestDb, loadSampleRoutes } from "./testDb";

const CITY_ROUTE = "bellville-to-khayelitsha";
let db: Db;
let communityRoute: string;

beforeEach(async () => {
  db = await createTestDb();
  await loadSampleRoutes();
  const added = await addCommunityRoute(
    db,
    { origin: "Umlazi", destination: "Isipingo", area: "Durban" },
    "phone-a",
  );
  communityRoute = added ?? "";
  const report = (deviceHash: string, routeId: string, day: number, locale: "zu" | "en") => ({
    _id: randomUUID(),
    routeId,
    fareCents: 1500,
    travelledOn: `2026-06-0${day}`,
    deviceHash,
    locale,
    createdAt: new Date(`2026-06-0${day}T10:00:00Z`),
  });
  await fareReportsCollection(db).insertMany([
    report("phone-a", CITY_ROUTE, 1, "zu"),
    report("phone-a", CITY_ROUTE, 2, "zu"),
    report("phone-b", communityRoute, 2, "en"),
  ]);
});

it("summarises usage", async () => {
  expect(await getUsageStats(db)).toEqual({
    reports: 3,
    phones: 2,
    returningPhones: 1,
    routesWithFares: 2,
    communityRoutes: 1,
    reportsByLanguage: { zu: 2, en: 1 },
  });
});

it("removes a community route with its reports, but never a City route", async () => {
  expect(await removeCommunityRoute(db, communityRoute)).toBe(true);
  expect(await findRoute(db, communityRoute)).toBeNull();
  expect(await fareReportsCollection(db).countDocuments()).toBe(2);

  expect(await removeCommunityRoute(db, CITY_ROUTE)).toBe(false);
  expect(await fareReportsCollection(db).countDocuments()).toBe(2);
});
