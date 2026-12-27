import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { theme } from "@/theme/tokens";

/** WCAG relative luminance of a #RRGGBB colour. */
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const [red = 0, green = 0, blue = 0] = channels;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(foreground: string, background: string): number {
  const [light = 0, dark = 0] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

describe("theme", () => {
  it.each([
    ["text on background", theme.text, theme.background],
    ["muted text on tinted surface", theme.textMuted, theme.surfaceTint],
    ["text on secondary", theme.onSecondary, theme.secondary],
    ["muted text on secondary", theme.onSecondaryMuted, theme.secondary],
    ["button label on accent", theme.onAccent, theme.accent],
    ["error text on tinted surface", theme.danger, theme.surfaceTint],
  ])("%s meets WCAG AA (4.5:1)", (_name, foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps colour values out of every file except tokens.ts", () => {
    const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter(
      (file) => /\.(css|tsx?)$/.test(file) && !file.endsWith("tokens.ts"),
    );
    const offenders = files.filter((file) =>
      /#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(readFileSync(`src/${file}`, "utf8")),
    );
    expect(offenders).toEqual([]);
  });
});
