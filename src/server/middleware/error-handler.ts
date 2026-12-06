/**
 * Central Hono error and 404 handler mapping operational errors to safe JSON payloads.
 * Logs internal failure details via Logger while shielding clients from stack traces.
 * Collaborators: src/server/lib/errors.ts, src/server/lib/logger.ts, src/server/config/http.ts
 * Governs: CODE_QUALITY.md › Typed Errors, SECURITY.md › Safe Error Responses
 */
import type { ErrorHandler, NotFoundHandler } from 'hono';
import { HTTP_STATUS } from '../config/http.js';
import { AppError } from '../lib/errors.js';
import type { Logger } from '../lib/logger.js';

/** Build central Hono error handler backed by structured logging. */
export function createErrorHandler(logger: Logger): ErrorHandler {
  return (err, ctx) => {
    if (err instanceof AppError) {
      logger.warn('operational_error', {
        code: err.code,
        status: err.statusCode,
        path: ctx.req.path,
        detail: err.message,
      });
      return ctx.json({ error: { code: err.code, message: err.userMessage } }, err.statusCode);
    }
    logger.error('unhandled_error', {
      path: ctx.req.path,
      detail: err instanceof Error ? err.message : 'unknown',
    });
    return ctx.json(
      { error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' } },
      HTTP_STATUS.INTERNAL_ERROR,
    );
  };
}

/** Build JSON 404 handler for unknown API routes. */
export function createNotFoundHandler(): NotFoundHandler {
  return (ctx) =>
    ctx.json(
      { error: { code: 'NOT_FOUND', message: 'Requested resource was not found.' } },
      HTTP_STATUS.NOT_FOUND,
    );
}
