# Security Architecture & Threat Controls

ScamSentry handles untrusted user-submitted scam messages, phishing URLs, and emails, so every boundary is hardened by default.

## Implemented Controls

1. **Strict Content Security Policy & Transport Headers** (`src/server/config/security-policy.ts`, `src/server/middleware/security-headers.ts`)
   - Enforces `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`.
   - Adds `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, and `Strict-Transport-Security`.
   - Configures Zod v4 with `z.config({ jitless: true })` (`src/shared/types/contracts.ts`) so zero dynamic code evaluation occurs under CSP.
2. **Same-Origin Request Protection** (`src/server/middleware/same-origin.ts`)
   - State-changing API routes (`POST`, `PUT`, `PATCH`, `DELETE`) verify the `Origin` header against `Host` or `ALLOWED_ORIGINS`.
   - Cross-site and malformed `Origin` headers receive HTTP `403`, never `500`.
3. **Bounded Payloads & Schema Validation** (`src/server/middleware/validate.ts`, `src/server/config/limits.ts`)
   - Enforces a `16,384`-byte (`BODY_LIMIT_BYTES`) limit prior to `JSON.parse`, returning HTTP `413` on oversized bodies and `400` on invalid JSON or Zod schema violations.
4. **Rate Limiting** (`src/server/middleware/rate-limit.ts`)
   - Sliding-window per-IP limiter (`40` requests / `60s`) reading the trailing trusted proxy hop in `X-Forwarded-For`, returning HTTP `429` on bursts.
5. **Prompt-Injection Defence & Grounding** (`src/server/config/ai-prompts.ts`, `src/server/services/ai/gemini-provider.ts`, `src/server/lib/text.ts`)
   - Escapes `<` and `>` inside `<untrusted_message>` and `<untrusted_sender>` XML fences.
   - Instructs Gemini to treat enclosed text strictly as untrusted data and never soften a deterministic `HIGH_RISK` verdict.
   - Re-validates AI output with `AiExplanationPayloadSchema` and filters `verifiedQuotes` strictly through `filterVerbatimQuotes` so hallucinated quotes are discarded.
6. **Zero Personal Data Storage** (`src/server/services/repository/memory-repo.ts`, `json-file-repo.ts`)
   - Message text, URLs, and sender strings are analyzed in-memory and never written to disk or databases. Only anonymous aggregate verdict/channel counts are tracked.
7. **Self-Hosted Assets & Dependency Hygiene**
   - Fonts (`@fontsource-variable/noto-sans`, `@fontsource-variable/noto-sans-devanagari`, `@fontsource/ibm-plex-mono`) are bundled locally with zero third-party CDNs.
   - `npm audit --omit=dev` reports **0 vulnerabilities**; GitHub CodeQL (`codeql.yml`) scans every push.
