import { createHmac, randomUUID } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { getDeviceHashSecret } from "./config";

/**
 * A random id in a cookie tells one phone from another without a sign-up. It is only set when
 * someone shares a fare, and only its keyed hash is stored, so the database alone cannot be
 * linked back to a phone.
 */
const COOKIE_NAME = "device_id";
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;

function hashDeviceId(id: string): string {
  return createHmac("sha256", getDeviceHashSecret()).update(id).digest("hex");
}

/** The hash for this phone, or null if it has never shared a fare. */
export function readDeviceHash(request: NextRequest): string | null {
  const id = request.cookies.get(COOKIE_NAME)?.value;
  return id ? hashDeviceId(id) : null;
}

export function identifyDevice(request: NextRequest): { id: string; hash: string } {
  const id = request.cookies.get(COOKIE_NAME)?.value ?? randomUUID();
  return { id, hash: hashDeviceId(id) };
}

export function rememberDevice(response: NextResponse, id: string): void {
  response.cookies.set(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR_SECONDS,
    path: "/",
  });
}

export function forgetDevice(response: NextResponse): void {
  response.cookies.delete(COOKIE_NAME);
}
