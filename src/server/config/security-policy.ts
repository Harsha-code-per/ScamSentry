/**
 * Security headers and strict Content Security Policy configuration.
 * Denies inline scripts, eval, framing, and third-party CDNs while enforcing modern transport headers.
 * Collaborators: src/server/middleware/security-headers.ts
 * Governs: SECURITY.md › Strict CSP & Transport Headers
 */

/** Strict Content Security Policy directives applied to all responses. */
export const CSP_DIRECTIVES: readonly string[] = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

/** Serialized CSP header string. */
export const CONTENT_SECURITY_POLICY = CSP_DIRECTIVES.join('; ');

/** Static security headers enforced on every HTTP response. */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};
