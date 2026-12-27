import { MongoServerError, type Db } from "mongodb";
import { fareReportsCollection } from "../db/collections";
import { addDays, todayInSouthAfrica } from "../dates";
import { MAX_REPORT_AGE_DAYS, summariseFares, type FareSummary } from "./fareSummary";
import type { FareReportInput } from "./schemas";

const MAX_REPORTS_PER_DAY = 20;
const DUPLICATE_KEY = 11000;

export type AddReportResult = "created" | "duplicate" | "daily_limit";

/**
 * Saves a report. The unique index allows one per device, route and travel date.
 *
 * A phone that lost its connection before the answer arrived sends the report again with the same
 * id. That replaces the first copy, so the passenger is not counted twice.
 */
export async function addFareReport(
  db: Db,
  { reportId, ...report }: FareReportInput,
  deviceHash: string,
  now = new Date(),
): Promise<AddReportResult> {
  const reports = fareReportsCollection(db);
  const sinceYesterday = new Date(now.getTime() - 86_400_000);
  const recent = await reports.countDocuments({ deviceHash, createdAt: { $gt: sinceYesterday } });
  if (recent >= MAX_REPORTS_PER_DAY) return "daily_limit";

  try {
    const saved = { ...report, deviceHash, createdAt: now };
    await reports.replaceOne({ _id: reportId }, saved, { upsert: true });
    return "created";
  } catch (error) {
    if (error instanceof MongoServerError && error.code === DUPLICATE_KEY) return "duplicate";
    throw error;
  }
}

/** Fare summaries by route id. Routes without recent reports are left out. */
export async function getFareSummaries(
  db: Db,
  routeIds: string[],
  today = todayInSouthAfrica(),
): Promise<Map<string, FareSummary>> {
  const oldest = addDays(today, -MAX_REPORT_AGE_DAYS);
  const reports = await fareReportsCollection(db)
    .find({ routeId: { $in: routeIds }, travelledOn: { $gte: oldest } })
    .toArray();

  const byRoute = Map.groupBy(reports, (report) => report.routeId);
  const summaries = new Map<string, FareSummary>();
  for (const [routeId, routeReports] of byRoute) {
    const summary = summariseFares(routeReports, today);
    if (summary) summaries.set(routeId, summary);
  }
  return summaries;
}
