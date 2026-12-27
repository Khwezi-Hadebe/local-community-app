import { expect, it } from "vitest";
import { addDays, todayInSouthAfrica } from "@/lib/dates";

it("uses South African time, two hours ahead of UTC", () => {
  expect(todayInSouthAfrica(new Date("2026-03-01T21:59:00Z"))).toBe("2026-03-01");
  expect(todayInSouthAfrica(new Date("2026-03-01T22:00:00Z"))).toBe("2026-03-02");
});

it("adds days across a month end", () => {
  expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
});
