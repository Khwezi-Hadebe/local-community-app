import type { Db } from "mongodb";
import type { Locale } from "@/i18n/routing";
import { fareReportsCollection, routesCollection } from "./db/collections";

export interface UsageStats {
  reports: number;
  /** Phones that sent at least one report. People who only looked are not counted. */
  phones: number;
  returningPhones: number;
  routesWithFares: number;
  communityRoutes: number;
  reportsByLanguage: Partial<Record<Locale, number>>;
}

/** The numbers I need to describe a pilot. A returning phone reported on two or more dates. */
export async function getUsageStats(db: Db): Promise<UsageStats> {
  const reports = await fareReportsCollection(db)
    .find({}, { projection: { deviceHash: 1, routeId: 1, locale: 1, createdAt: 1 } })
    .toArray();

  const datesByPhone = new Map<string, Set<string>>();
  const reportsByLanguage: UsageStats["reportsByLanguage"] = {};
  for (const { deviceHash, locale, createdAt } of reports) {
    const dates = datesByPhone.get(deviceHash) ?? new Set();
    datesByPhone.set(deviceHash, dates.add(createdAt.toISOString().slice(0, 10)));
    reportsByLanguage[locale] = (reportsByLanguage[locale] ?? 0) + 1;
  }

  return {
    reports: reports.length,
    phones: datesByPhone.size,
    returningPhones: [...datesByPhone.values()].filter((dates) => dates.size > 1).length,
    routesWithFares: new Set(reports.map((report) => report.routeId)).size,
    communityRoutes: await routesCollection(db).countDocuments({ source: "community" }),
    reportsByLanguage,
  };
}
