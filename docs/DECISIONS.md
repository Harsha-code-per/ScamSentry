# Architecture Decision Records

## ADR-001: Conventional Layer Folder Structure

- **Context:** Domain-only folder names obscure architectural roles to new reviewers and automated audits.
- **Decision:** Organize server and client into conventional layers (`config/`, `types/`, `features/`, `services/`, `lib/`, `middleware/`, `components/`, `hooks/`, `pages/`) with one composition root (`src/server/index.ts`).
- **Consequences:** Dependency arrows point strictly inward (`routes/UI → services → strategies/config`); every folder's role is self-evident.

## ADR-002: Deterministic Forensic Engine Before Gemini AI

- **Context:** Relying solely on an LLM for risk scoring creates latency, cost, and prompt-injection risks where malicious message text could soften a scam verdict.
- **Decision:** Run pure deterministic URL and text strategy registries (`scam-analysis/`, `url-forensics/`) first to lock `riskScore` and `verdict`, then invoke Gemini AI strictly for plain-language explanation and verbatim evidence quoting.
- **Consequences:** Risk scores are 100% reproducible, unit-testable, and immune to prompt injection; the app remains fully functional offline or without an API key.

## ADR-003: Strategy Registry for Rules & Action Planning

- **Context:** Growing `if/else` chains for scam heuristics, URL checks, and recovery steps quickly violate complexity limits.
- **Decision:** Model URL checks (`URL_FORENSIC_STRATEGIES`), scam detectors (`SCAM_ANALYSIS_STRATEGIES`), and action rules (`ACTION_PLAN_RULES`) as uniform strategy registries.
- **Consequences:** Adding a new scam pattern or recovery step requires one small module plus one registry entry without editing existing rules.

## ADR-004: Ports, Adapters & Resilient Gemini Model Chain

- **Context:** External AI providers and storage backends can fail, time out, or vary between local dev, tests, and production.
- **Decision:** Define `ThreatExplainerPort` and `TelemetryRepositoryPort` in `src/server/types/ports.ts`, backed by `GeminiExplainerProvider`, `ResilientExplainerChain`, `FallbackExplainerProvider`, `CachedExplainerProvider`, `MemoryTelemetryRepository`, and `JsonFileTelemetryRepository`.
- **Consequences:** Every boundary is tested using clean in-memory implementations and injected generators without network calls.

## ADR-005: Zod v4 Single Source of Truth in Jitless Mode

- **Context:** Duplicating TypeScript interfaces and runtime validators causes contract drift, while Zod's default JIT compiler probes dynamic code generation blocked by strict CSP.
- **Decision:** Enable `z.config({ jitless: true })` in `src/shared/types/contracts.ts` and derive request types, response types, and Gemini's `responseJsonSchema` from one schema file.
- **Consequences:** Zero CSP `eval` violations and guaranteed client-server-AI contract parity.

## ADR-006: Zero Personal Data Persistence

- **Context:** Citizens paste sensitive SMS texts, phone numbers, and banking details into scam checkers.
- **Decision:** Analyze user-submitted text strictly in-memory and persist only anonymous aggregate counts (`totalScans`, `highRiskCount`, channel totals) in `TelemetryRepositoryPort`.
- **Consequences:** Zero risk of leaking citizen messages or PII from logs or storage.

## ADR-007: CSS Keyframes & Native SVG Over Heavy UI Libraries

- **Context:** Third-party animation and charting libraries inflate bundle size and hurt mobile LCP.
- **Decision:** Implement the hero "Intercepted Inbox" animation using contained CSS keyframes (`landing.css`) and render URL anatomy & tactic charts as native SVG (`UrlAnatomySvg.tsx`, `ThreatVerdictPanel.tsx`).
- **Consequences:** Lean client bundles (`5.07 kB` CSS gzipped, `< 74 kB` entry JS gzipped) and smooth `prefers-reduced-motion` compliance.
