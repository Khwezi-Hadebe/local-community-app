/** Error codes the API returns. The interface translates them, so the API sends no prose. */
export const API_ERRORS = {
  invalid_request: 400,
  route_not_found: 404,
  duplicate: 409,
  daily_limit: 429,
  server_error: 500,
} as const;

export type ApiErrorCode = keyof typeof API_ERRORS;

/** Thrown inside a handler to answer with one of the codes above. */
export class ApiError extends Error {
  constructor(readonly code: ApiErrorCode) {
    super(code);
  }
}
