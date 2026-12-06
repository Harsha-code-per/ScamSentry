/**
 * Typed application error hierarchy mapping failures to canonical HTTP status codes and safe user messages.
 * Ensures internal details are logged on the server while clients receive clean, non-leaky responses.
 * Collaborators: src/server/middleware/error-handler.ts, src/server/config/http.ts
 * Governs: CODE_QUALITY.md › Typed Errors, SECURITY.md › Safe Error Responses
 */
import { HTTP_STATUS, type HttpStatusCode } from '../config/http.js';

/** Options describing an operational AppError instance. */
export interface AppErrorOptions {
  readonly statusCode: HttpStatusCode;
  readonly code: string;
  readonly userMessage: string;
  readonly internalMessage?: string;
}

/** Base typed error carried to the central Hono error handler. */
export class AppError extends Error {
  public readonly statusCode: HttpStatusCode;
  public readonly code: string;
  public readonly userMessage: string;

  /** Construct an operational AppError with HTTP status, machine code, and safe user copy. */
  public constructor(options: AppErrorOptions) {
    super(options.internalMessage ?? options.userMessage);
    this.name = 'AppError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.userMessage = options.userMessage;
  }
}

/** Create a 400 Bad Request validation error. */
export function badRequestError(userMessage: string, detail?: string): AppError {
  return new AppError({
    statusCode: HTTP_STATUS.BAD_REQUEST,
    code: 'VALIDATION_ERROR',
    userMessage,
    ...(detail !== undefined ? { internalMessage: detail } : {}),
  });
}

/** Create a 403 Forbidden cross-origin rejection error. */
export function forbiddenOriginError(detail?: string): AppError {
  return new AppError({
    statusCode: HTTP_STATUS.FORBIDDEN,
    code: 'FORBIDDEN_ORIGIN',
    userMessage: 'Cross-origin requests are not permitted.',
    ...(detail !== undefined ? { internalMessage: detail } : {}),
  });
}

/** Create a 413 Payload Too Large error. */
export function payloadTooLargeError(limitBytes: number): AppError {
  return new AppError({
    statusCode: HTTP_STATUS.PAYLOAD_TOO_LARGE,
    code: 'PAYLOAD_TOO_LARGE',
    userMessage: `Request body exceeds the ${String(limitBytes)} byte limit.`,
  });
}

/** Create a 429 Rate Limit Exceeded error. */
export function rateLimitError(): AppError {
  return new AppError({
    statusCode: HTTP_STATUS.TOO_MANY_REQUESTS,
    code: 'RATE_LIMITED',
    userMessage: 'Too many requests. Please pause briefly and try again.',
  });
}
