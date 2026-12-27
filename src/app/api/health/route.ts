import { NextResponse } from "next/server";
import { apiHandler } from "@/lib/api/handler";
import { getDb } from "@/lib/db/client";

export const dynamic = "force-dynamic";

/** Used after a deployment to check that the app can reach its database. */
export const GET = apiHandler(async () => {
  await getDb().command({ ping: 1 });
  return NextResponse.json({ status: "ok" });
});
