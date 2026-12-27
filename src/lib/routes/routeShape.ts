import type { Position } from "../db/collections";

export interface RouteShape {
  /** The "d" attribute of an SVG path. */
  line: string;
  start: [x: number, y: number];
  end: [x: number, y: number];
}

/** Fits a route into a width by height box. Good enough at city scale, with no map tiles. */
export function routeShape(
  path: Position[],
  width: number,
  height: number,
  padding: number,
): RouteShape | null {
  if (path.length < 2) return null;

  // One degree of longitude is shorter than one of latitude this far south.
  const longitudeScale = Math.cos(((path[0]?.[1] ?? 0) * Math.PI) / 180);
  const points = path.map(([lng, lat]) => [lng * longitudeScale, -lat] as const);
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
  const [spanX, spanY] = [Math.max(...xs) - minX, Math.max(...ys) - minY];
  if (spanX === 0 && spanY === 0) return null;

  const scale = Math.min(
    (width - 2 * padding) / (spanX || Number.EPSILON),
    (height - 2 * padding) / (spanY || Number.EPSILON),
  );
  const round = (value: number) => Math.round(value * 10) / 10;
  const fitted = points.map(([x, y]): [number, number] => [
    round((width - spanX * scale) / 2 + (x - minX) * scale),
    round((height - spanY * scale) / 2 + (y - minY) * scale),
  ]);

  return {
    line: `M${fitted.map((point) => point.join(" ")).join("L")}`,
    start: fitted[0]!,
    end: fitted[fitted.length - 1]!,
  };
}
