/**
 * The only place colour values live. Palette: ice blue (main, ~60%), ocean (secondary, ~30%)
 * and aqua green (accent, ~10%, for calls to action and highlights).
 *
 * `cssVariables()` turns the theme into CSS custom properties, so changing a colour here
 * changes it everywhere.
 */
export const palette = {
  ice50: "#F3F9FC",
  ice100: "#E4F1F8",
  ice200: "#C9E2EF",
  ocean900: "#06283D",
  ocean800: "#0A3A55",
  ocean700: "#0B4F6C",
  ocean600: "#2A6480",
  aqua400: "#2EE6B8",
  aqua500: "#14CFA2",
  aqua100: "#CFF8EC",
  coral: "#A8324A",
  white: "#FFFFFF",
} as const;

export const theme = {
  background: palette.ice50,
  surfaceTint: palette.ice100,
  surfaceGlass: "rgba(255, 255, 255, 0.72)",
  surfaceDarkGlass: "rgba(201, 226, 239, 0.14)",
  borderDarkGlass: "rgba(201, 226, 239, 0.32)",
  surface: palette.white,
  border: palette.ice200,
  textStrong: palette.ocean900,
  text: palette.ocean700,
  textMuted: palette.ocean600,
  secondaryDeep: palette.ocean900,
  secondary: palette.ocean700,
  onSecondary: palette.ice50,
  onSecondaryMuted: palette.ice200,
  accent: palette.aqua400,
  accentHover: palette.aqua500,
  accentSoft: palette.aqua100,
  onAccent: palette.ocean900,
  danger: palette.coral,
  glow: "rgba(46, 230, 184, 0.35)",
  shadow: "rgba(6, 40, 61, 0.16)",
} as const;

/** CSS custom properties, e.g. `--color-accent: #2EE6B8;`, for the :root rule. */
export function cssVariables(): string {
  const toKebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  const lines = Object.entries(theme).map(([name, value]) => `--color-${toKebab(name)}: ${value};`);
  return `:root { ${lines.join(" ")} }`;
}
