/**
 * Hono middleware attaching strict CSP, framing, MIME-sniffing, and transport security headers.
 * Collaborators: src/server/config/security-policy.ts, src/server/app.ts
 * Governs: SECURITY.md › Strict CSP & Transport Headers
 */
import type { MiddlewareHandler } from 'hono';
import { SECURITY_HEADERS } from '../config/security-policy.js';

/** Apply hardened security headers to every HTTP response. */
export function securityHeadersMiddleware(): MiddlewareHandler {
  return async (ctx, next) => {
    await next();
    for (const [header, value] of Object.entries(SECURITY_HEADERS)) {
      ctx.header(header, value);
    }
  };
}
