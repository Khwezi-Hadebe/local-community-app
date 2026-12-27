import { describe, expect, it } from "vitest";
import { addDays } from "@/lib/dates";
import { summariseFares, type FareObservation } from "@/lib/fares/fareSummary";

const TODAY = "2026-06-30";

/** One report per rand amount, each from a different passenger, all on the same day. */
function reports(rands: number[], daysAgo = 1, device = "passenger"): FareObservation[] {
  return rands.map((rand, index) => ({
    fareCents: rand * 100,
    travelledOn: addDays(TODAY, -daysAgo),
    deviceHash: `${device}-${daysAgo}-${index}`,
  }));
}

describe("summariseFares", () => {
  it("returns null when there are no recent reports", () => {
    expect(summariseFares([], TODAY)).toBeNull();
    expect(summariseFares(reports([17], 181), TODAY)).toBeNull();
  });

  it("is not moved by one mistyped fare", () => {
    expect(summariseFares(reports([17, 17, 18, 17, 170]), TODAY)).toMatchObject({
      typicalCents: 1700,
      lowCents: 1700,
      highCents: 1800,
      reportCount: 5,
    });
  });

  it("follows a fare increase once enough passengers report it", () => {
    const beforeIncrease = reports(Array(10).fill(15), 60);
    const afterIncrease = reports(Array(6).fill(18), 2);
    expect(summariseFares([...beforeIncrease, ...afterIncrease], TODAY)?.typicalCents).toBe(1800);
  });

  it("counts each passenger once, using their newest report", () => {
    const honest = reports([17, 17, 17]);
    const repeated = [1, 2, 3, 4, 5, 6].map((daysAgo) => ({
      fareCents: 9000,
      travelledOn: addDays(TODAY, -daysAgo),
      deviceHash: "one-person",
    }));
    expect(summariseFares([...repeated, ...honest], TODAY)).toMatchObject({
      typicalCents: 1700,
      reportCount: 4,
    });
  });

  it("rounds to 50 cents", () => {
    expect(summariseFares(reports([16, 17]), TODAY)?.typicalCents).toBe(1650);
  });

  it.each([
    [2, "low"],
    [3, "medium"],
    [6, "high"],
  ])("with %i passengers gives %s confidence", (count, confidence) => {
    expect(summariseFares(reports(Array(count).fill(17)), TODAY)?.confidence).toBe(confidence);
  });
});
