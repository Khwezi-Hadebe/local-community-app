import { NextResponse } from "next/server";
import { apiHandler } from "@/lib/api/handler";
import { getDb } from "@/lib/db/client";
import { forgetDevice, readDeviceHash } from "@/lib/device";
import { deleteDeviceData } from "@/lib/personalData";

/** Deletes the fares this phone shared and clears its cookie (a right under POPIA). */
export const DELETE = apiHandler(async (request) => {
  const deviceHash = readDeviceHash(request);
  const deletedReports = deviceHash ? await deleteDeviceData(getDb(), deviceHash) : 0;
  const response = NextResponse.json({ deletedReports });
  forgetDevice(response);
  return response;
});
