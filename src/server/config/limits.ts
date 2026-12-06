/**
 * Centralized numerical limits, timeouts, risk thresholds, and cache policies.
 * Keeping every magic number in one config module prevents drift between engine, UI, and middleware.
 * Collaborators: src/server/features/*, src/server/middleware/*, src/server/services/ai/*
 * Governs: CODE_QUALITY.md › Named Constants, EFFICIENCY.md › Bounded Resources
 */

/** Maximum request JSON body size in bytes (16 KB). */
export const BODY_LIMIT_BYTES = 16_384;

/** Minimum content length allowed for threat analysis. */
export const MIN_CONTENT_CHARS = 8;

/** Maximum content length allowed for threat analysis. */
export const MAX_CONTENT_CHARS = 4_000;

/** Maximum URL string length for dedicated URL inspection. */
export const MAX_URL_CHARS = 512;

/** Maximum entries kept in the in-memory AI explanation LRU cache. */
export const AI_CACHE_MAX_ENTRIES = 128;

/** Cache time-to-live in milliseconds (15 minutes). */
export const AI_CACHE_TTL_MS = 15 * 60 * 1_000;

/** Minimum SDK timeout enforced by Gemini API (12 seconds). */
export const AI_REQUEST_TIMEOUT_MS = 12_000;

/** Low deterministic temperature for grounded forensic explanations. */
export const AI_TEMPERATURE = 0.15;

/** Maximum output tokens requested from Gemini. */
export const AI_MAX_OUTPUT_TOKENS = 480;

/** Ordered Gemini model preference chain (fast lite model first). */
export const GEMINI_MODEL_CHAIN: readonly string[] = ['gemini-2.5-flash-lite', 'gemini-2.5-flash'];

/** Rate limit sliding window duration in milliseconds (60 seconds). */
export const RATE_LIMIT_WINDOW_MS = 60_000;

/** Maximum API requests per client IP within the rate limit window. */
export const RATE_LIMIT_MAX_REQUESTS = 40;

/** Risk score threshold at or above which a threat is classified HIGH_RISK. */
export const HIGH_RISK_THRESHOLD = 65;

/** Risk score threshold at or above which a threat is classified SUSPICIOUS. */
export const SUSPICIOUS_RISK_THRESHOLD = 30;

/** Maximum number of URLs extracted and scored from a single message body. */
export const MAX_EXTRACTED_URLS = 5;

/** Maximum Levenshtein edit distance to flag brand lookalike impersonation. */
export const BRAND_SIMILARITY_MAX_DISTANCE = 2;

/** Maximum total score cap on the 0-100 forensic risk scale. */
export const MAX_RISK_SCORE = 100;

/** Cache-Control max-age for immutable hashed client assets (1 year). */
export const IMMUTABLE_ASSET_MAX_AGE_SECONDS = 31_536_000;
