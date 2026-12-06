/**
 * Single authoritative HTTP status code map used across middleware, error classes, and routes.
 * Eliminates scattered numeric HTTP status literals across server modules.
 * Collaborators: src/server/lib/errors.ts, src/server/middleware/*, src/server/features/*
 * Governs: CODE_QUALITY.md › Single Source of Truth
 */

/** Canonical HTTP status codes used by ScamSentry endpoints. */
export const HTTP_STATUS = {
  OK: 200,
  BAD_REQUEST: 400,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  PAYLOAD_TOO_LARGE: 413,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_ERROR: 500,
  BAD_GATEWAY: 502,
} as const;

/** Union of valid ScamSentry HTTP status values. */
export type HttpStatusCode = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS];
