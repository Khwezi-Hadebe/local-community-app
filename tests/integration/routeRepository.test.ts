import type { Db } from "mongodb";
import { beforeAll, describe, expect, it } from "vitest";
import { routesCollection } from "@/lib/db/collections";
import { findRoute, listPlaces, searchRoutes } from "@/lib/routes/routeRepository";
import { loadSampleRoutes, createTestDb } from "./testDb";

let db: Db;

beforeAll(async () => {
  db = await createTestDb();
  await loadSampleRoutes();
});

const titles = async (from: string, to: string) =>
  (await searchRoutes(db, { from, to })).map((route) => `${route.origin} > ${route.destination}`);

describe("route repository", () => {
  it("does not create duplicates when routes are loaded twice", async () => {
    const before = await routesCollection(db).countDocuments();
    await loadSampleRoutes();
    expect(await routesCollection(db).countDocuments()).toBe(before);
  });

  it("lists the asked-for direction first, then the way back", async () => {
    expect(await titles("bellville", "khayelitsha")).toEqual([
      "Bellville > Khayelitsha",
      "Khayelitsha > Bellville",
    ]);
  });

  it("understands other spellings and part of a name", async () => {
    expect(await titles("guguletu", "")).toEqual(["Gugulethu > Claremont"]);
    expect(await titles("site b", "")).toHaveLength(1);
  });

  it("treats special characters as text, not as a pattern", async () => {
    expect(await titles(".*", "")).toEqual([]);
  });

  it("returns nothing for an empty search", async () => {
    expect(await titles(" ", "")).toEqual([]);
  });

  it("finds one route by slug and lists places in order", async () => {
    expect(await findRoute(db, "bellville-to-khayelitsha")).toMatchObject({ origin: "Bellville" });
    expect(await findRoute(db, "nowhere")).toBeNull();
    const places = await listPlaces(db);
    expect(places).toContain("Khayelitsha (Site B)");
    expect(places).toEqual([...places].sort((a, b) => a.localeCompare(b)));
  });
});
