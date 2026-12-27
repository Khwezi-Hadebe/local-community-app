import { describe, expect, it } from "vitest";
import { importCityRoutes, type CityRoutes } from "@/lib/routes/importRoutes";

const IMPORTED_AT = new Date("2026-01-01T00:00:00Z");

function feature(ORGN: string, DSTN: string, metres = 10_000): CityRoutes["features"][number] {
  return {
    properties: { ORGN, DSTN, Shape__Length: metres },
    geometry: {
      type: "LineString",
      coordinates: [
        [18.6, -33.9],
        [18.5, -33.95],
      ],
    },
  };
}

const importAll = (...features: CityRoutes["features"]) =>
  importCityRoutes({ type: "FeatureCollection", features }, IMPORTED_AT);

describe("importCityRoutes", () => {
  it("builds a route with a readable slug and length in kilometres", () => {
    const { routes } = importAll(feature("KHAYELITSHA", "CLAREMONT (VIA PHILIPPI)", 21_340));
    expect(routes).toEqual([
      expect.objectContaining({
        _id: "khayelitsha-to-claremont-via-philippi",
        origin: "Khayelitsha",
        destination: "Claremont",
        via: "Philippi",
        lengthKm: 21.3,
        source: "city-of-cape-town",
      }),
    ]);
  });

  it("keeps the shortest drawing of a duplicated route", () => {
    const { routes, skipped } = importAll(
      feature("NYANGA", "MOWBRAY", 18_000),
      feature("NYANGA", "MOWBRAY", 13_000),
    );
    expect(routes.map((route) => route.lengthKm)).toEqual([13]);
    expect(skipped.duplicate).toBe(1);
  });

  it("skips blank names and routes that end where they start", () => {
    const { routes, skipped } = importAll(
      feature(" ", "LANGA"),
      feature("CROSS ROADS", "CROSS RAODS"),
    );
    expect(routes).toEqual([]);
    expect(skipped).toMatchObject({ missingPlace: 1, sameStartAndEnd: 1 });
  });
});
