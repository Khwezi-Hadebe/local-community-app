import { parseRand } from "@/lib/fares/money";
import { MAX_FARE_CENTS, MIN_FARE_CENTS } from "@/lib/fares/limits";

/** Reads the fields drawn by FareFields. Returns null when the fare is not a sensible amount. */
export function readFare(form: FormData): { fareCents: number; travelledOn: string } | null {
  const fareCents = parseRand(String(form.get("fare")));
  if (fareCents === null || fareCents < MIN_FARE_CENTS || fareCents > MAX_FARE_CENTS) return null;
  return { fareCents, travelledOn: String(form.get("travelledOn")) };
}
