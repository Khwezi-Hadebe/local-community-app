import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { API_ERRORS, ApiError, type ApiErrorCode } from "./errors";

function errorResponse(code: ApiErrorCode): NextResponse {
  return NextResponse.json({ error: code }, { status: API_ERRORS[code] });
}

/** Wraps a route handler so every failure becomes a JSON error code. */
export function apiHandler(handle: (request: NextRequest) => Promise<NextResponse>) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      return await handle(request);
    } catch (error) {
      if (error instanceof ApiError) return errorResponse(error.code);
      console.error("Unexpected API error", error);
      return errorResponse("server_error");
    }
  };
}

export async function readBody<T extends z.ZodType>(
  request: NextRequest,
  schema: T,
): Promise<z.infer<T>> {
  const body: unknown = await request.json().catch(() => null);
  const result = schema.safeParse(body);
  if (!result.success) throw new ApiError("invalid_request");
  return result.data;
}
