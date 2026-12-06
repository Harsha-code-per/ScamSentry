/**
 * Same-origin guard for state-changing API requests.
 * Rejects cross-site origins and malformed Origin headers with 403 rather than 500.
 * Collaborators: src/server/lib/errors.ts, src/server/app.ts
 * Governs: SECURITY.md › Cross-Origin Request Protection
 */
import type { MiddlewareHandler } from 'hono';
import { forbiddenOriginError } from '../lib/errors.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function parseOriginHost(originHeader: string): string | null {
  if (!URL.canParse(originHeader)) {
    return null;
  }
  return new URL(originHeader).host.toLowerCase();
}

function isOriginPermitted(
  originHeader: string,
  hostHeader: string,
  allowlist: ReadonlySet<string>,
): boolean {
  const originHost = parseOriginHost(originHeader);
  if (!originHost) {
    return false;
  }
  if (allowlist.has(originHeader.toLowerCase())) {
    return true;
  }
  return originHost === hostHeader.toLowerCase();
}

/** Reject state-changing requests whose Origin header does not match the Host or allowlist. */
export function sameOriginMiddleware(allowedOrigins: readonly string[] = []): MiddlewareHandler {
  const allowlist = new Set(allowedOrigins.map((entry) => entry.toLowerCase()));

  return async (ctx, next) => {
    if (!MUTATING_METHODS.has(ctx.req.method.toUpperCase())) {
      await next();
      return;
    }
    const originHeader = ctx.req.header('origin');
    if (!originHeader) {
      await next();
      return;
    }
    const hostHeader = ctx.req.header('host') ?? '';
    if (!isOriginPermitted(originHeader, hostHeader, allowlist)) {
      throw forbiddenOriginError(`Blocked origin: ${originHeader}`);
    }
    await next();
  };
}
