/**
 * Boundary validation middleware enforcing byte limits before parsing JSON against a Zod schema.
 * Rejects oversized bodies with 413 and malformed payloads with 400.
 * Collaborators: src/server/config/limits.ts, src/server/lib/errors.ts
 * Governs: SECURITY.md › Body Size & Schema Validation
 */
import type { Context } from 'hono';
import type { ZodType } from 'zod';
import { BODY_LIMIT_BYTES } from '../config/limits.js';
import { badRequestError, payloadTooLargeError } from '../lib/errors.js';

async function readBoundedText(ctx: Context): Promise<string> {
  const contentLength = Number(ctx.req.header('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > BODY_LIMIT_BYTES) {
    throw payloadTooLargeError(BODY_LIMIT_BYTES);
  }
  const rawText = await ctx.req.text();
  if (Buffer.byteLength(rawText, 'utf8') > BODY_LIMIT_BYTES) {
    throw payloadTooLargeError(BODY_LIMIT_BYTES);
  }
  return rawText;
}

/** Read raw request text up to BODY_LIMIT_BYTES and parse/validate with the supplied Zod schema. */
export async function parseValidatedJson<T>(ctx: Context, schema: ZodType<T>): Promise<T> {
  const rawText = await readBoundedText(ctx);
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch (err) {
    throw badRequestError(
      'Request body must be valid JSON.',
      err instanceof Error ? err.message : 'invalid json',
    );
  }
  const result = schema.safeParse(parsedJson);
  if (!result.success) {
    const firstIssue = result.error.issues[0]?.message ?? 'Invalid request fields.';
    throw badRequestError(firstIssue, result.error.message);
  }
  return result.data;
}
