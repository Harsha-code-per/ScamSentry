# Code Quality Standard & Measured Audit

ScamSentry follows **Clean Code**, **SOLID**, **Ports and Adapters**, and **Functional Core / Imperative Shell** across conventional server and client layers (`config/`, `types/`, `features/`, `services/`, `lib/`, `middleware/`, `components/`, `hooks/`).

## Architectural Patterns

| Pattern                    | Purpose                                                | Location                                       |
| -------------------------- | ------------------------------------------------------ | ---------------------------------------------- |
| **Strategy Registry**      | Interchangeable scam, URL, and action-plan rules       | `src/server/features/*/strategies/registry.ts` |
| **Ports & Adapters**       | Decouples core logic from Gemini AI and storage        | `src/server/types/ports.ts`                    |
| **Decorator**              | LRU + TTL caching over `ThreatExplainerPort`           | `src/server/services/ai/cached-provider.ts`    |
| **Chain + Fallback**       | Ordered Gemini model chain with rules-only fallback    | `src/server/services/ai/gemini-chain.ts`       |
| **Repository**             | Anonymous aggregate counter persistence (no user text) | `src/server/services/repository/*`             |
| **Single Source of Truth** | Zod v4 schemas deriving TypeScript & AI JSON schemas   | `src/shared/types/contracts.ts`                |
| **Composition Root**       | Sole module reading `process.env` and wiring services  | `src/server/index.ts`                          |

## Measured Code Audit

All metrics below were measured directly on the repository:

| Metric                                                                          | Limit / Standard                               | Measured Result                                                                            |
| ------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------ |
| ESLint (`strictTypeChecked`, `stylisticTypeChecked`, `sonarjs`, `jsx-a11y`)     | 0 errors, 0 warnings                           | **0 errors, 0 warnings**                                                                   |
| TypeScript (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`) | 0 errors                                       | **0 errors** (client + server)                                                             |
| Complexity per function                                                         | Cyclomatic ≤ 8, Cognitive ≤ 15                 | **Enforced & passing**                                                                     |
| Function length                                                                 | ≤ 30 logic lines (≤ 60 React TSX)              | **Enforced & passing**                                                                     |
| Source files & lines (`repo-metrics.py`)                                        | 35–80 avg lines/file                           | **85 source files, 5,256 LOC, 61.8 avg lines**                                             |
| Longest server logic file                                                       | ≤ 200 code lines                               | `src/server/features/scam-analysis/service.ts` (151 lines)                                 |
| Longest client component                                                        | ≤ 200 code lines                               | `src/client/components/scanner/ThreatVerdictPanel.tsx` (207 lines total)                   |
| Module headers & JSDoc coverage                                                 | 100% file headers                              | **100% headers (`header%=100`), 1.47 JSDoc/export**                                        |
| Escape hatches (`any`, `eslint-disable`, `eval`, `innerHTML`)                   | 0 allowed                                      | **0 (`any=0`, `disable=0`)**                                                               |
| Vitest unit/UI/HTTP suite                                                       | ≥ 95% lines/stmts, ≥ 90% funcs, ≥ 85% branches | **15 files, 28 tests passing (96.67% lines, 96.49% stmts, 95.01% funcs, 85.96% branches)** |
| PromptWars `cq-audit.py`                                                        | 0 findings                                     | **0 findings in 86 source files & 15 test files**                                          |
