/** Fares are stored as whole cents, so there is no floating point rounding. */

/** Reads "17", "R17", "17.50" or "17,50". Returns null if it is not an amount in rand. */
export function parseRand(input: string): number | null {
  const match = /^R?\s*(\d{1,5})(?:[.,](\d{1,2}))?$/i.exec(input.trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
}

/** 1700 gives "R17" and 1750 gives "R17.50", the way fares are written at a rank. */
export function formatRand(cents: number): string {
  return cents % 100 === 0 ? `R${cents / 100}` : `R${(cents / 100).toFixed(2)}`;
}
