import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api/errors";
import { apiHandler, readBody } from "@/lib/api/handler";
import { getDb } from "@/lib/db/client";
import { identifyDevice, rememberDevice } from "@/lib/device";
import { addFareReport } from "@/lib/fares/fareRepository";
import { newRouteSchema } from "@/lib/fares/schemas";
import { addCommunityRoute } from "@/lib/routes/routeRepository";

/** Adds a missing route together with its first fare. */
export const POST = apiHandler(async (request) => {
  const { origin, destination, area, ...fare } = await readBody(request, newRouteSchema);
  if (origin.toLowerCase() === destination.toLowerCase()) throw new ApiError("invalid_request");

  const db = getDb();
  const device = identifyDevice(request);
  const routeId = await addCommunityRoute(db, { origin, destination, area }, device.hash);
  if (!routeId) throw new ApiError("daily_limit");
  const result = await addFareReport(db, { routeId, ...fare }, device.hash);
  if (result !== "created") throw new ApiError(result);

  const response = NextResponse.json({ routeId }, { status: 201 });
  rememberDevice(response, device.id);
  return response;
});
