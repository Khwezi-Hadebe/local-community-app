import { describe, expect, it } from "vitest";
import { formatRand, parseRand } from "@/lib/fares/money";

describe("parseRand", () => {
  it.each([
    ["17", 1700],
    ["R17", 1700],
    [" r 17,5 ", 1750],
    ["17.50", 1750],
    ["17.05", 1705],
  ])("reads %s", (input, cents) => expect(parseRand(input)).toBe(cents));

  it.each(["", "abc", "-5", "17.505", "1 700", "1e3"])("rejects %j", (input) =>
    expect(parseRand(input)).toBeNull(),
  );
});

describe("formatRand", () => {
  it("leaves out zero cents", () => {
    expect(formatRand(1700)).toBe("R17");
    expect(formatRand(1750)).toBe("R17.50");
  });
});
