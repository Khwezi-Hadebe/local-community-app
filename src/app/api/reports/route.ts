import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api/errors";
import { apiHandler, readBody } from "@/lib/api/handler";
import { getDb } from "@/lib/db/client";
import { identifyDevice, rememberDevice } from "@/lib/device";
import { addFareReport } from "@/lib/fares/fareRepository";
import { fareReportSchema } from "@/lib/fares/schemas";
import { findRoute } from "@/lib/routes/routeRepository";

/** Shares a fare on an existing route. */
export const POST = apiHandler(async (request) => {
  const report = await readBody(request, fareReportSchema);
  const db = getDb();
  if (!(await findRoute(db, report.routeId))) throw new ApiError("route_not_found");

  const device = identifyDevice(request);
  const result = await addFareReport(db, report, device.hash);
  if (result !== "created") throw new ApiError(result);

  const response = NextResponse.json({ routeId: report.routeId }, { status: 201 });
  rememberDevice(response, device.id);
  return response;
});
