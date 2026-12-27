import { addDays } from "../dates";

/** Older reports are ignored: fares usually change once or twice a year. */
export const MAX_REPORT_AGE_DAYS = 180;

/** Only the newest reports count, so the typical fare follows an increase quickly. */
const REPORTS_USED = 10;

const MEDIUM_CONFIDENCE = 3;
const HIGH_CONFIDENCE = 6;

export type Confidence = "low" | "medium" | "high";

export interface FareObservation {
  fareCents: number;
  /** YYYY-MM-DD */
  travelledOn: string;
  deviceHash: string;
}

export interface FareSummary {
  typicalCents: number;
  /** The middle half of the reports lies between low and high. */
  lowCents: number;
  highCents: number;
  /** Passengers counted, not raw reports. */
  reportCount: number;
  lastTravelledOn: string;
  confidence: Confidence;
}

/** Linear interpolation between the closest values, for a sorted, non-empty list. */
function quantile(sorted: number[], fraction: number): number {
  const position = (sorted.length - 1) * fraction;
  const below = sorted[Math.floor(position)] ?? 0;
  const above = sorted[Math.ceil(position)] ?? below;
  return below + (above - below) * (position % 1);
}

/** Taxi fares move in steps of 50 cents. */
const roundTo50Cents = (cents: number) => Math.round(cents / 50) * 50;

function confidenceFor(passengers: number): Confidence {
  if (passengers >= HIGH_CONFIDENCE) return "high";
  return passengers >= MEDIUM_CONFIDENCE ? "medium" : "low";
}

/** Keeps each passenger's newest report, so nobody can shift the fare by reporting often. */
function newestPerDevice(reports: FareObservation[]): FareObservation[] {
  const newestFirst = [...reports].sort((a, b) => b.travelledOn.localeCompare(a.travelledOn));
  const seen = new Set<string>();
  return newestFirst.filter(({ deviceHash }) => {
    if (seen.has(deviceHash)) return false;
    seen.add(deviceHash);
    return true;
  });
}

/**
 * The typical fare is the median of the newest reports. A median ignores the odd wrong amount
 * (R170 typed instead of R17) where an average would not.
 */
export function summariseFares(reports: FareObservation[], today: string): FareSummary | null {
  const oldest = addDays(today, -MAX_REPORT_AGE_DAYS);
  const recent = newestPerDevice(reports.filter((report) => report.travelledOn >= oldest));
  const used = recent.slice(0, REPORTS_USED);
  const [newest] = used;
  if (!newest) return null;

  const fares = used.map((report) => report.fareCents).sort((a, b) => a - b);
  return {
    typicalCents: roundTo50Cents(quantile(fares, 0.5)),
    lowCents: roundTo50Cents(quantile(fares, 0.25)),
    highCents: roundTo50Cents(quantile(fares, 0.75)),
    reportCount: used.length,
    lastTravelledOn: newest.travelledOn,
    confidence: confidenceFor(used.length),
  };
}
