const MS_PER_DAY = 86_400_000;

/** Calendar date in South Africa as YYYY-MM-DD, wherever the server or phone runs. */
export function todayInSouthAfrica(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Johannesburg" }).format(now);
}

/** Moves a YYYY-MM-DD date by whole days. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * MS_PER_DAY).toISOString().slice(0, 10);
}
