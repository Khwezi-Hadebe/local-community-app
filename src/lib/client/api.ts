import type { ApiErrorCode } from "../api/errors";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiErrorCode | "offline" };

/** Calls the app's own API. A failed connection becomes the "offline" error. */
export async function callApi<T>(
  method: "POST" | "DELETE",
  path: string,
  body?: unknown,
): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    return { ok: false, error: "offline" };
  }
  const payload = await response.json().catch(() => null);
  if (response.ok && payload) return { ok: true, data: payload as T };
  return { ok: false, error: payload?.error ?? "server_error" };
}
