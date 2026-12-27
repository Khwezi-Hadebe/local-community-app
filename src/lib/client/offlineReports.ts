import type { FareReportInput } from "../fares/schemas";
import { callApi, type ApiResult } from "./api";

/** Reports made without a connection wait here until the phone is back online. */
const STORAGE_KEY = "malini.offlineReports";

type Send = (report: FareReportInput) => Promise<ApiResult<unknown>>;

export const sendReport: Send = (report) => callApi("POST", "/api/reports", report);

function readReports(storage: Storage): FareReportInput[] {
  try {
    return JSON.parse(storage.getItem(STORAGE_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function writeReports(storage: Storage, reports: FareReportInput[]): void {
  if (reports.length === 0) storage.removeItem(STORAGE_KEY);
  else storage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

export function saveForLater(report: FareReportInput, storage: Storage = localStorage): void {
  writeReports(storage, [...readReports(storage), report]);
}

function removeSaved(report: FareReportInput, storage: Storage): void {
  const others = readReports(storage).filter(({ reportId }) => reportId !== report.reportId);
  writeReports(storage, others);
}

/**
 * Sends saved reports one by one and returns how many the server now has. A report stays on the
 * phone until the server answers, so leaving the page halfway loses nothing. Sending one twice
 * is harmless, because the report id stays the same. Reports it will never accept are dropped.
 */
export async function sendSavedReports(
  send: Send = sendReport,
  storage: Storage = localStorage,
): Promise<number> {
  let delivered = 0;
  for (const report of readReports(storage)) {
    const result = await send(report);
    if (!result.ok && (result.error === "offline" || result.error === "server_error")) continue;
    if (result.ok || result.error === "duplicate") delivered += 1;
    removeSaved(report, storage);
  }
  return delivered;
}
