/**
 * In-memory sliding-window IP rate limiter protecting API and AI endpoints from abuse.
 * Reads the trailing trusted proxy hop of X-Forwarded-For on Cloud Run / Render.
 * Collaborators: src/server/config/limits.ts, src/server/lib/errors.ts
 * Governs: SECURITY.md › Rate Limiting
 */
import type { MiddlewareHandler } from 'hono';
import { RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_MS } from '../config/limits.js';
import { rateLimitError } from '../lib/errors.js';
import type { ClockFn } from '../types/ports.js';

/** Configuration options for IP rate limiting. */
export interface RateLimitOptions {
  readonly maxRequests?: number;
  readonly windowMs?: number;
  readonly now?: ClockFn;
}

function resolveClientIp(forwardedFor: string | undefined, realIp: string | undefined): string {
  if (forwardedFor) {
    const hops = forwardedFor.split(',').map((item) => item.trim());
    const trustedHop = hops.at(-1);
    if (trustedHop) {
      return trustedHop;
    }
  }
  const trimmedRealIp = realIp?.trim() ?? '';
  return trimmedRealIp.length > 0 ? trimmedRealIp : 'local';
}

/** Enforce sliding-window per-IP request quotas on API routes. */
export function rateLimitMiddleware(options: RateLimitOptions = {}): MiddlewareHandler {
  const maxRequests = options.maxRequests ?? RATE_LIMIT_MAX_REQUESTS;
  const windowMs = options.windowMs ?? RATE_LIMIT_WINDOW_MS;
  const now = options.now ?? (() => Date.now());
  const buckets = new Map<string, number[]>();

  return async (ctx, next) => {
    const clientIp = resolveClientIp(
      ctx.req.header('x-forwarded-for'),
      ctx.req.header('x-real-ip'),
    );
    const currentMs = now();
    const recent = (buckets.get(clientIp) ?? []).filter((ts) => currentMs - ts < windowMs);
    if (recent.length >= maxRequests) {
      throw rateLimitError();
    }
    recent.push(currentMs);
    buckets.set(clientIp, recent);
    await next();
  };
}
