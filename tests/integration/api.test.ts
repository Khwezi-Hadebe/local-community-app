import { randomUUID } from "node:crypto";
import type { Db } from "mongodb";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it } from "vitest";
import { GET as getHealth } from "@/app/api/health/route";
import { DELETE as deleteMyData } from "@/app/api/my-data/route";
import { POST as postReport } from "@/app/api/reports/route";
import { POST as postRoute } from "@/app/api/routes/route";
import { fareReportsCollection, routesCollection } from "@/lib/db/collections";
import { addDays, todayInSouthAfrica } from "@/lib/dates";
import { getFareSummaries } from "@/lib/fares/fareRepository";
import { listRecentlyReported } from "@/lib/routes/routeRepository";
import { createTestDb, loadSampleRoutes } from "./testDb";

const ROUTE_ID = "bellville-to-khayelitsha";
const today = todayInSouthAfrica();
const validReport = () => ({
  reportId: randomUUID(),
  routeId: ROUTE_ID,
  fareCents: 1700,
  travelledOn: today,
  locale: "zu",
});
const validRoute = () => ({
  reportId: randomUUID(),
  origin: "Umlazi",
  destination: "Durban Station",
  area: "Durban",
  fareCents: 2000,
  travelledOn: today,
  locale: "zu",
});

let db: Db;

beforeEach(async () => {
  db = await createTestDb();
  await loadSampleRoutes();
});

function request(method: string, body?: unknown, cookie?: string): NextRequest {
  return new NextRequest("http://localhost/api", {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: cookie ? { cookie } : {},
  });
}

const cookieFrom = (response: Response) => response.headers.get("set-cookie")?.split(";")[0] ?? "";

describe("POST /api/reports", () => {
  it("saves a fare and stores a hash instead of the device id", async () => {
    const response = await postReport(request("POST", validReport()));
    expect(response.status).toBe(201);
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");

    const saved = await fareReportsCollection(db).findOne({ routeId: ROUTE_ID });
    expect(saved).toMatchObject({ fareCents: 1700, travelledOn: today, locale: "zu" });
    expect(cookieFrom(response)).not.toContain(saved?.deviceHash);
  });

  it("accepts one report per phone, route and day", async () => {
    const cookie = cookieFrom(await postReport(request("POST", validReport())));
    const again = await postReport(request("POST", { ...validReport(), fareCents: 9000 }, cookie));
    expect(again.status).toBe(409);

    const yesterday = { ...validReport(), travelledOn: addDays(today, -1) };
    expect((await postReport(request("POST", yesterday, cookie))).status).toBe(201);
  });

  it("counts a report once when a phone sends it again without its cookie", async () => {
    const report = validReport();
    await postReport(request("POST", report));
    const retry = await postReport(request("POST", report));
    expect(retry.status).toBe(201);
    expect(await fareReportsCollection(db).countDocuments()).toBe(1);

    // The report now belongs to the cookie the phone did receive, so it can still delete it.
    await deleteMyData(request("DELETE", undefined, cookieFrom(retry)));
    expect(await fareReportsCollection(db).countDocuments()).toBe(0);
  });

  it("puts the route on the recently reported list", async () => {
    expect(await listRecentlyReported(db, 6)).toEqual([]);
    await postReport(request("POST", validReport()));
    expect(await listRecentlyReported(db, 6)).toMatchObject([{ _id: ROUTE_ID }]);
  });

  it("stops a phone after 20 reports in a day", async () => {
    const cookie = cookieFrom(await postReport(request("POST", validReport())));
    for (let day = 1; day < 20; day += 1) {
      const report = { ...validReport(), travelledOn: addDays(today, -day) };
      expect((await postReport(request("POST", report, cookie))).status).toBe(201);
    }
    const oneMore = { ...validReport(), travelledOn: addDays(today, -20) };
    expect((await postReport(request("POST", oneMore, cookie))).status).toBe(429);
  });

  it.each([
    ["a fare below R5", { fareCents: 100 }],
    ["part of a cent", { fareCents: 1700.5 }],
    ["a future date", { travelledOn: addDays(today, 1) }],
    ["an old date", { travelledOn: addDays(today, -181) }],
    ["an unknown language", { locale: "fr" }],
    ["a query object as route id", { routeId: { $ne: null } }],
  ])("rejects %s", async (_name, change) => {
    const response = await postReport(request("POST", { ...validReport(), ...change }));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "invalid_request" });
  });

  it("answers 404 for an unknown route", async () => {
    const response = await postReport(request("POST", { ...validReport(), routeId: "nowhere" }));
    expect(response.status).toBe(404);
  });
});

describe("POST /api/routes", () => {
  it("adds a community route with its first fare", async () => {
    const response = await postRoute(request("POST", validRoute()));
    expect(response.status).toBe(201);
    const { routeId } = await response.json();
    expect(routeId).toBe("umlazi-to-durban-station-durban");

    const summaries = await getFareSummaries(db, [routeId]);
    expect(summaries.get(routeId)).toMatchObject({ typicalCents: 2000, confidence: "low" });
  });

  it("adds the fare to the existing route when it is already listed", async () => {
    const known = {
      ...validRoute(),
      origin: "Bellville",
      destination: "Khayelitsha",
      area: "cape town",
    };
    const before = await routesCollection(db).countDocuments();
    const response = await postRoute(request("POST", known));
    expect(await response.json()).toEqual({ routeId: ROUTE_ID });
    expect(await routesCollection(db).countDocuments()).toBe(before);
  });

  it.each([
    ["a link in a name", { origin: "https://example.com" }],
    ["markup in a name", { origin: "<b>Umlazi</b>" }],
    ["the same start and end", { destination: "umlazi" }],
  ])("rejects %s", async (_name, change) => {
    expect((await postRoute(request("POST", { ...validRoute(), ...change }))).status).toBe(400);
  });

  it("stops a phone after five new routes in a day", async () => {
    const cookie = cookieFrom(await postRoute(request("POST", validRoute())));
    const statuses = [];
    for (const origin of ["Kwamashu", "Ntuzuma", "Inanda", "Chatsworth", "Phoenix"]) {
      statuses.push((await postRoute(request("POST", { ...validRoute(), origin }, cookie))).status);
    }
    expect(statuses).toEqual([201, 201, 201, 201, 429]);
  });
});

describe("DELETE /api/my-data", () => {
  it("removes this phone's reports and leaves everyone else's", async () => {
    const cookie = cookieFrom(await postRoute(request("POST", validRoute())));
    await postReport(request("POST", validReport()));

    const response = await deleteMyData(request("DELETE", undefined, cookie));
    expect(await response.json()).toEqual({ deletedReports: 1 });
    expect(await fareReportsCollection(db).countDocuments()).toBe(1);
    expect(await routesCollection(db).countDocuments({ createdBy: { $exists: true } })).toBe(0);
  });
});

it("GET /api/health reports that the database is reachable", async () => {
  expect((await getHealth(request("GET"))).status).toBe(200);
});
