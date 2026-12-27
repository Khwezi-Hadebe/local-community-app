import { expect, it } from "vitest";
import { routeShape } from "@/lib/routes/routeShape";

it("fits the route in the box with north at the top", () => {
  const shape = routeShape(
    [
      [18.4, -34.0],
      [18.5, -33.9],
    ],
    200,
    100,
    10,
  );
  expect(shape?.start[1]).toBe(90);
  expect(shape?.end[1]).toBe(10);
  expect(shape!.start[0]).toBeGreaterThan(10);
  expect(shape!.end[0]).toBeLessThan(190);
  expect(shape?.line).toMatch(/^M[\d. ]+L[\d. ]+$/);
});

it("draws nothing for a community route without a path, or a single point", () => {
  expect(routeShape([], 200, 100, 10)).toBeNull();
  expect(routeShape(Array(2).fill([18.4, -34]), 200, 100, 10)).toBeNull();
});
