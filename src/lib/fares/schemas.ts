import { z } from "zod";
import { routing } from "@/i18n/routing";
import { addDays, todayInSouthAfrica } from "../dates";
import { MAX_REPORT_AGE_DAYS } from "./fareSummary";

/** R5 to R1,500 covers local trips and the long-distance routes in the City's data. */
export const MIN_FARE_CENTS = 500;
export const MAX_FARE_CENTS = 150_000;

const travelledOn = z.iso.date().refine((date) => {
  const today = todayInSouthAfrica();
  return date <= today && date >= addDays(today, -MAX_REPORT_AGE_DAYS);
}, "must be a recent date and not in the future");

const fareFields = {
  fareCents: z.int().min(MIN_FARE_CENTS).max(MAX_FARE_CENTS),
  travelledOn,
  locale: z.enum(routing.locales),
};

/** Free text is limited to what place names need, which also keeps out links and markup. */
const placeName = z
  .string()
  .trim()
  .min(2)
  .max(60)
  .regex(/^[\p{L}\d][\p{L}\d '&/().-]*$/u)
  .transform((name) => name.replace(/\s+/g, " "));

export const fareReportSchema = z.object({ routeId: z.string().min(1).max(200), ...fareFields });

/** A new route always comes with a first fare, so there are no empty community routes. */
export const newRouteSchema = z.object({
  origin: placeName,
  destination: placeName,
  area: placeName,
  ...fareFields,
});

export type FareReportInput = z.infer<typeof fareReportSchema>;
export type NewRouteInput = z.infer<typeof newRouteSchema>;
