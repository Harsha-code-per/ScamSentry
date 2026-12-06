# ScamSentry — AI Scam Shield

**Detect, Explain & Prevent Digital Scams across phishing messages, fraudulent websites, fake offers, suspicious emails, and social-engineering attempts.**

[![CI](https://github.com/Harsha-code-per/ScamSentry/actions/workflows/ci.yml/badge.svg)](https://github.com/Harsha-code-per/ScamSentry/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Harsha-code-per/ScamSentry/actions/workflows/codeql.yml/badge.svg)](https://github.com/Harsha-code-per/ScamSentry/actions/workflows/codeql.yml)
![Coverage](https://img.shields.io/badge/coverage-96.61%25%20lines-0f766e)
![Accessibility](https://img.shields.io/badge/WCAG%202.2%20AA-0%20violations-1e1b4b)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

- **Live Deployment:** https://scamsentry-6s4q.onrender.com
- **Stack:** TypeScript, React 19, Vite, Hono (`@hono/node-server`), Zod v4 (`jitless`), Google Gemini (`@google/genai`), Vitest, Playwright + `@axe-core/playwright`
- **Bilingual Support:** English & हिन्दी (Devanagari)

---

## Contents

1. [Chosen Vertical](#chosen-vertical)
2. [Approach and Logic](#approach-and-logic)
3. [How the Solution Works](#how-the-solution-works)
4. [Google Services Used](#google-services-used)
5. [Assumptions](#assumptions)
6. [Evaluation Map](#evaluation-map)
7. [Engineering Principles](#engineering-principles)
8. [Run Locally & Checks](#run-locally--checks)
9. [Deploy Commands](#deploy-commands)
10. [Project Layout](#project-layout)
11. [Sources](#sources)

---

## Chosen Vertical

**Civic Cyber Safety & Citizen Fraud Prevention (India & Global).** Citizens—especially parents, elders, and small-business owners—receive deceptive KYC SMS messages, UPI QR refund traps, prepaid Telegram job lures, spoofed login links, and "digital arrest" intimidation calls with seconds to react. ScamSentry acts as a calm forensic shield that evaluates risk deterministically, explains the exact manipulation in plain words, and orders immediate recovery steps by what the user has already done.

| Brief Phrase                  | Feature Delivering It                                                                                        | Code Location                                                         | Proving Test                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------- |
| _Phishing messages_           | SMS/WhatsApp heuristic rules + 1-tap `SBI KYC SMS` sample                                                    | `src/server/features/scam-analysis/`                                  | `tests/server/features/scam-analysis/service.test.ts`   |
| _Fraudulent websites_         | Domain lookalike, typosquat, Punycode, `@` trick, raw IP & SVG URL anatomy                                   | `src/server/features/url-forensics/`, `UrlAnatomySvg.tsx`             | `tests/server/features/url-forensics/service.test.ts`   |
| _Fake offers_                 | Lottery, prize-claim, & daily-income prepaid task detectors                                                  | `src/server/features/scam-analysis/strategies/fake-offer.ts`          | `tests/server/features/scam-analysis/service.test.ts`   |
| _Suspicious emails_           | Email lure inference & claimed sender cross-check                                                            | `src/server/features/scam-analysis/service.ts`                        | `tests/server/features/scam-analysis/service.test.ts`   |
| _Social-engineering attempts_ | Secrecy, authority coercion, emergency pretext rules + 6-lever Manipulation Lab                              | `src/client/pages/SocialEngineeringPage.tsx`                          | `tests/client/WorkspacePages.test.tsx`                  |
| _Explain why risky_           | Grounded Gemini AI + verbatim quote verification + SVG tactic bars                                           | `src/server/services/ai/gemini-provider.ts`, `ThreatVerdictPanel.tsx` | `tests/server/services/ai/explainer.test.ts`            |
| _Clear actionable guidance_   | Context-ordered Action Plan (`1930`, `cybercrime.gov.in`, Chakshu), Family Warning copy, Spot-the-Scam Drill | `src/server/features/action-planner/`, `PreventionPage.tsx`           | `tests/server/features/action-planner/registry.test.ts` |

---

## Approach and Logic

```mermaid
flowchart LR
  Input["User Text + Sender + Context"] --> Validate["Zod v4 Schema + 16 KB Body Guard"]
  Validate --> UrlEngine["URL Forensics Registry"]
  Validate --> ScamEngine["Scam Analysis Registry"]
  UrlEngine --> Score["Deterministic Risk Score (0-100) + Verdict"]
  ScamEngine --> Score
  Score --> Cache{"SHA-256 LRU Cache?"}
  Cache -- Hit --> Plan["Context Action Planner"]
  Cache -- Miss --> Gemini["Gemini Model Chain (Fenced Prompt)"]
  Gemini -- Valid JSON --> Verbatim["Verbatim Quote Grounding"]
  Gemini -- Timeout/Invalid --> Fallback["Deterministic Bilingual Fallback"]
  Verbatim --> Plan
  Fallback --> Plan
  Plan --> Response["Verdict + Next Steps + Evidence"]
```

1. **Deterministic Forensic Core:** Pure rules evaluate URLs (`brand-lookalike`, `obfuscated-host`, `suspicious-tld`, `shortener-redirect`) and text signals (`credential-harvest`, `payment-trap`, `phishing-link`, `fake-offer`, `urgency-coercion`, `impersonation`) first.
2. **Grounded AI Layer:** User text is XML-fenced with `<` and `>` escaped (`fenceUntrustedText`) before calling Gemini (`gemini-2.5-flash-lite` → `gemini-2.5-flash`). Outputs are validated against `AiExplanationPayloadSchema` and filtered to verbatim quotes present in the original message.
3. **Context-Ordered Action Planner:** Adapts recovery steps based on `audience` (`self`, `elder_family`, `small_business`), `exposure` (`not_clicked`, `clicked_link`, `shared_credentials`, `sent_money`), and `locale` (`en`, `hi`).

---

## How the Solution Works

| Step                     | Module                                                      | What Happens                                                                                                             |
| ------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1. Security & Validation | `src/server/middleware/`                                    | Enforces CSP, same-origin check (`403`), IP rate limit (`429`), 16 KB body limit (`413`), and Zod schema parsing (`400`) |
| 2. Forensic Scoring      | `src/server/features/scam-analysis/service.ts`              | Extracts up to 5 URLs, evaluates strategy registries, computes `riskScore` (`0-100`), `verdict`, and tactic breakdown    |
| 3. Explanation & Cache   | `src/server/services/ai/cached-provider.ts`                 | Checks SHA-256 LRU cache (`128` entries / `15m`), calls Gemini chain or falls back offline                               |
| 4. Context Action Plan   | `src/server/features/action-planner/strategies/registry.ts` | Orders urgent steps (`tel:1930`, card/UPI freeze, device scan, Chakshu reporting)                                        |
| 5. Telemetry             | `src/server/services/repository/`                           | Increments anonymous verdict/channel counters only; zero personal text is ever saved                                     |

### Example API Response (`POST /api/analyze`)

```json
{
  "detectedChannel": "phishing_message",
  "riskScore": 86,
  "verdict": "HIGH_RISK",
  "confidenceLabel": "High",
  "explanationSource": "deterministic-fallback",
  "actionPlan": [
    {
      "id": "freeze-1930",
      "priority": "immediate",
      "title": "Call 1930 immediately & freeze your bank/UPI account",
      "officialLinkHref": "tel:1930"
    }
  ]
}
```

---

## Google Services Used

| Service / Tool                      | Role in ScamSentry                                                                                                | Code Location                               |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| **Google Gemini (`@google/genai`)** | Structured JSON plain-language scam explanation in English & Hindi (`gemini-2.5-flash-lite` → `gemini-2.5-flash`) | `src/server/services/ai/gemini-provider.ts` |
| **Google Cloud Run Ready**          | Multi-stage non-root container listening on `PORT` with `/api/health`                                             | `Dockerfile`, `src/server/index.ts`         |
| **Noto Sans & Devanagari Fonts**    | Self-hosted Google variable fonts for English & Hindi legibility                                                  | `src/client/main.tsx`                       |

---

## Assumptions

- User-submitted messages are processed in-memory only; no user accounts or persistent message logs are kept.
- When `GEMINI_API_KEY` is unset or unreachable, the deterministic rules engine and bilingual fallback explainer keep all features 100% operational.
- Official reporting links point to Indian national cybercrime portals (`1930`, `cybercrime.gov.in`, `sancharsaathi.gov.in`, `sachet.rbi.org.in`).

---

## Evaluation Map

| Criterion             | Documentation                                                              | Key Implementation Files                                                                                |
| --------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Code Quality**      | [CODE_QUALITY.md](CODE_QUALITY.md), [docs/DECISIONS.md](docs/DECISIONS.md) | `src/server/features/*/strategies/`, `src/server/types/ports.ts`, `eslint.config.js`                    |
| **Security**          | [SECURITY.md](SECURITY.md)                                                 | `src/server/config/security-policy.ts`, `src/server/middleware/*`, `src/server/config/ai-prompts.ts`    |
| **Efficiency**        | [EFFICIENCY.md](EFFICIENCY.md)                                             | `src/server/lib/cache.ts`, `src/server/services/ai/cached-provider.ts`, `src/client/App.tsx`            |
| **Testing**           | [TESTING.md](TESTING.md)                                                   | `tests/**`, `e2e/scamsentry.spec.ts`, `.github/workflows/ci.yml`                                        |
| **Accessibility**     | [ACCESSIBILITY.md](ACCESSIBILITY.md)                                       | `src/client/components/layout/WorkspaceShell.tsx`, `ThreatInputPanel.tsx`, `src/client/styles/base.css` |
| **Problem Alignment** | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md)                               | `src/server/features/*`, `src/client/pages/*`                                                           |

---

## Engineering Principles

| Principle                  | Application in ScamSentry                                                                | Reference File                           |
| -------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------- |
| **Single Source of Truth** | Request, response, and Gemini JSON schemas derived from one Zod contract                 | `src/shared/types/contracts.ts`          |
| **Single Responsibility**  | Separate modules for rate limit, same-origin, validation, caching, and each rule         | `src/server/middleware/rate-limit.ts`    |
| **Dependency Inversion**   | Services depend on `ThreatExplainerPort` and `TelemetryRepositoryPort`                   | `src/server/types/ports.ts`              |
| **Data Over Branches**     | Protected brands, risky TLDs, shorteners, tactics, and presets in typed tables           | `src/server/config/domain-rules.ts`      |
| **Fail-Safe Degradation**  | Gemini chain fails over cleanly to deterministic bilingual explanations                  | `src/server/services/ai/gemini-chain.ts` |
| **KISS / YAGNI**           | History API router, CSS keyframe motion, and inline SVG charts—zero heavy UI libs        | `src/client/lib/router.ts`               |
| **Clean Code**             | Cyclomatic ≤ 8, Cognitive ≤ 15, ≤ 30 logic lines/fn, 0 `any`, 0 `console` outside logger | `eslint.config.js`                       |

---

## Run Locally & Checks

```bash
npm ci
cp .env.example .env   # optional: set GEMINI_API_KEY
npm run dev:server     # starts API on :8080
npm run dev:client     # starts Vite on :5173
```

| Check                                            | Command              | Verified Result                                                           |
| ------------------------------------------------ | -------------------- | ------------------------------------------------------------------------- |
| Format, Lint, Types, Unit + Coverage, Build      | `npm run verify`     | **Pass** (`14` test files, `27` tests, `96.61%` lines, `0` lint warnings) |
| Production Dependency Audit                      | `npm run audit:prod` | **0 vulnerabilities**                                                     |
| Playwright + Axe WCAG 2.2 AA (Desktop + Pixel 7) | `npm run test:e2e`   | **4/4 passed, 0 violations**                                              |
| PromptWars Quality Audit                         | `npm run audit:cq`   | **0 findings**                                                            |

---

## Deploy Commands

**Render (Free Tier Docker Blueprint via `render.yaml`):**
Connect the public GitHub repository on Render and set `GEMINI_API_KEY` as a secret environment variable.

**Google Cloud Run (Scale-to-Zero):**

```bash
gcloud run deploy scamsentry --source . --region asia-south1 \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --min-instances 0 --max-instances 1 --memory 512Mi --cpu-throttling --allow-unauthenticated
```

---

## Project Layout

```text
src/
  shared/types/          Zod v4 contracts (single source of truth)
  server/
    config/              env, limits, http map, security-policy, domain-rules, ai-prompts, drills
    types/               ports (ThreatExplainerPort, TelemetryRepositoryPort)
    lib/                 AppError, logger, LruTtlCache, text, url-parser
    middleware/          security-headers, same-origin, rate-limit, validate, error-handler
    services/ai/         GeminiExplainerProvider, ResilientExplainerChain, Fallback, Cached decorator
    services/repository/ MemoryTelemetryRepository, JsonFileTelemetryRepository
    features/            health, scam-analysis, url-forensics, action-planner, prevention-drill
    app.ts & index.ts    Hono app factory & Composition Root
  client/
    config/              labels (EN/HI), nav, presets, landing-story, tactics
    hooks/               use-locale, use-threat-scanner, use-url-inspector
    lib/                 api-client (with AbortSignal.timeout), router
    components/          layout, scanner, url-inspector, prevention
    pages/               LandingPage, ScannerPage, UrlInspectorPage, SocialEngineeringPage, PreventionPage
tests/                   Mirrored unit, HTTP, and component UI tests
e2e/                     Playwright + @axe-core/playwright desktop & Pixel 7 suites
```

---

## Sources

- Indian Cyber Crime Coordination Centre (I4C) Helpline **1930** & Portal: https://cybercrime.gov.in
- Department of Telecommunications **Sanchar Saathi / Chakshu**: https://sancharsaathi.gov.in/sfc/
- Reserve Bank of India **RBI Sachet**: https://sachet.rbi.org.in

Licensed under the [MIT License](LICENSE).
