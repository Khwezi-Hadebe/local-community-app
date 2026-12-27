import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import zu from "../../messages/zu.json";

/** Flattens nested messages to { "Home.heading": "..." }. */
function flatten(node: object, prefix = ""): Record<string, string> {
  return Object.entries(node).reduce<Record<string, string>>((flat, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === "string"
      ? { ...flat, [path]: value }
      : { ...flat, ...flatten(value as object, path) };
  }, {});
}

/** Names of the ICU arguments in a message: "{count, plural, ...}" gives ["count"]. */
function argumentNames(message: string): string[] {
  const names = [...message.matchAll(/\{(\w+)(?=[,}])/g)].map((match) => match[1] ?? "");
  return [...new Set(names)].sort();
}

const english = flatten(en);
const zulu = flatten(zu);

describe("translations", () => {
  it("has the same keys in both languages", () => {
    expect(Object.keys(zulu).sort()).toEqual(Object.keys(english).sort());
  });

  it.each(Object.keys(english))("%s uses the same placeholders in both languages", (key) => {
    expect(argumentNames(zulu[key] ?? "")).toEqual(argumentNames(english[key] ?? ""));
  });

  it("has no empty messages and no em dashes", () => {
    for (const message of [...Object.values(english), ...Object.values(zulu)]) {
      expect(message.trim()).not.toBe("");
      expect(message).not.toContain("\u2014");
    }
  });
});
