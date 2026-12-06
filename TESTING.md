# Testing Strategy & Suite Matrix

ScamSentry enforces automated unit, component UI, HTTP boundary, and real-browser Playwright + axe accessibility tests in CI (`.github/workflows/ci.yml`) with strict V8 coverage thresholds (`lines ≥ 95%`, `statements ≥ 95%`, `functions ≥ 90%`, `branches ≥ 85%`).

## Test Suites

| Suite File                                                                               | Type             | What It Proves                                                                                                                                                                                                      |
| ---------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/server/features/url-forensics/service.test.ts`                                    | Unit             | Brand lookalikes, typosquats, `@` userinfo, raw IP, Punycode, risky TLDs, shorteners, and genuine safe domains                                                                                                      |
| `tests/server/features/scam-analysis/service.test.ts`                                    | Unit             | Phishing SMS, fake WFH/lottery offers, UPI QR traps, social-engineering pretexts, channel auto-detection, and negative safe cases (IRCTC)                                                                           |
| `tests/server/features/action-planner/registry.test.ts`                                  | Unit             | Exposure-ordered recovery (`sent_money` → 1930 first, `clicked_link`, `elder_family`) across English and Hindi                                                                                                      |
| `tests/server/services/ai/explainer.test.ts`                                             | Unit             | Prompt-injection `<` / `>` escaping, SDK timeout ≥ 10s, verbatim quote filtering, malformed/invalid failover, and cache-hit/no-fallback-cache rules                                                                 |
| `tests/server/services/repository/telemetry.test.ts`                                     | Unit             | In-memory and JSON-file aggregate counters store zero personal message text                                                                                                                                         |
| `tests/server/lib/cache.test.ts`, `text.test.ts`, `url-parser.test.ts`, `logger.test.ts` | Unit             | LRU eviction & TTL expiry, Levenshtein distance, bounded URL parsing, structured log level filtering                                                                                                                |
| `tests/server/app.test.ts`, `tests/server/middleware/middleware.test.ts`                 | HTTP Integration | Security headers (CSP, nosniff, DENY), `200`/`400`/`403`/`404`/`413`/`429`/`500` paths, `X-Forwarded-For`, static SPA serving                                                                                       |
| `tests/client/ScannerPage.test.tsx`                                                      | Component UI     | Empty-input linked alert, 1-tap preset loading, context radios reaching `/api/analyze`, focus moving to verdict `h2`, clipboard sharing, Hindi UI & API error states                                                |
| `tests/client/WorkspacePages.test.tsx`, `router.test.ts`                                 | Component UI     | Landing Hindi toggle, route transitions, URL Forensics validation/sample flow, sidebar collapse, drill scoring, error states                                                                                        |
| `e2e/scamsentry.spec.ts`                                                                 | E2E + Axe        | Desktop Chromium & Pixel 7 mobile walks across `/`, `/app/scanner`, `/app/url-inspector`, `/app/prevention`; zero WCAG 2.2 AA violations, zero console/CSP errors, zero horizontal overflow, cross-site `403` probe |

## Commands

```bash
npm run verify      # format:check + lint + typecheck + test:coverage + build
npm run test:e2e    # Playwright + @axe-core/playwright (desktop + Pixel 7)
npm run audit:prod  # npm audit --omit=dev
npm run audit:cq    # PromptWars cq-audit.py check
```
