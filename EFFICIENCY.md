# Efficiency & Resource Optimization

ScamSentry is engineered to stay fast on entry-level smartphones while minimizing AI compute cost and latency.

## Optimization Controls

| Area                                    | Implementation                                                                                                                            | File                                                                    |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Deterministic-First Pipeline**        | Pure rule strategies evaluate URLs and text in < 2 ms before invoking Gemini AI                                                           | `src/server/features/scam-analysis/service.ts`                          |
| **SHA-256 AI Request Deduplication**    | Bounded `LruTtlCache` (`128` entries, `15m` TTL) caches verified Gemini responses; never caches fallbacks when AI is configured           | `src/server/services/ai/cached-provider.ts`, `src/server/lib/cache.ts`  |
| **Model Chain & Bounded Generation**    | Tries `gemini-2.5-flash-lite` before `gemini-2.5-flash` at `temperature: 0.15`, `maxOutputTokens: 480`, `12s` timeout                     | `src/server/config/limits.ts`, `src/server/services/ai/gemini-chain.ts` |
| **Route Code-Splitting**                | Lazy-loads workspace pages (`ScannerPage`, `UrlInspectorPage`, `SocialEngineeringPage`, `PreventionPage`) from `LandingPage`              | `src/client/App.tsx`                                                    |
| **Zero Heavy UI Libraries**             | Bespoke inline SVG charts/diagrams (`UrlAnatomySvg`, `TacticBarsSvg`) and CSS keyframe animations instead of charting/animation libraries | `src/client/styles/landing.css`                                         |
| **HTTP Compression & Immutable Assets** | Gzip/Brotli via `hono/compress` and `Cache-Control: public, max-age=31536000, immutable` on `/assets/*`                                   | `src/server/app.ts`                                                     |
| **Scale-to-Zero Container**             | Multi-stage Alpine `Dockerfile` running as non-root `app` user; Render/Cloud Run free-tier ready                                          | `Dockerfile`, `render.yaml`                                             |

## Measured Client Build Chunks

- `index.html`: `0.88 kB` (`0.50 kB` gzip)
- Main CSS (`tokens.css` + `base.css` + `landing.css` + `workspace.css`): `25.09 kB` (`5.25 kB` gzip)
- Lazy chunks: `SocialEngineeringPage` (`1.45 kB` gzip), `PreventionPage` (`1.66 kB` gzip), `UrlInspectorPage` (`2.45 kB` gzip), `ScannerPage` (`5.35 kB` gzip)
