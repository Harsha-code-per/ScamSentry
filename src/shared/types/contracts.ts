/**
 * Shared Zod v4 contracts and inferred TypeScript types used across server, client, and AI output.
 * Configures Zod jitless mode so schema validation runs without dynamic eval under strict CSP.
 * Collaborators: src/server/features/*, src/server/services/ai/*, src/client/lib/api-client.ts
 * Governs: CODE_QUALITY.md › Single Source of Truth, SECURITY.md › Input & Output Validation
 */
import { z } from 'zod';

z.config({ jitless: true });

/** Supported UI and explanation locales. */
export const LocaleSchema = z.enum(['en', 'hi']);
export type Locale = z.infer<typeof LocaleSchema>;

/** Threat channel being inspected. */
export const ThreatChannelSchema = z.enum([
  'auto',
  'phishing_message',
  'fraudulent_website',
  'fake_offer',
  'suspicious_email',
  'social_engineering',
]);
export type ThreatChannel = z.infer<typeof ThreatChannelSchema>;

/** User profile context shaping guidance tone and escalation priority. */
export const AudienceRoleSchema = z.enum(['self', 'elder_family', 'small_business']);
export type AudienceRole = z.infer<typeof AudienceRoleSchema>;

/** Current exposure state controlling immediate emergency steps. */
export const ExposureStageSchema = z.enum([
  'not_clicked',
  'clicked_link',
  'shared_credentials',
  'sent_money',
]);
export type ExposureStage = z.infer<typeof ExposureStageSchema>;

/** Overall deterministic risk verdict tier. */
export const RiskVerdictSchema = z.enum(['HIGH_RISK', 'SUSPICIOUS', 'LIKELY_SAFE']);
export type RiskVerdict = z.infer<typeof RiskVerdictSchema>;

/** Psychological manipulation tactic category. */
export const TacticKindSchema = z.enum([
  'urgency',
  'authority',
  'fear_coercion',
  'greed_scarcity',
  'secrecy_isolation',
  'technical_deception',
]);
export type TacticKind = z.infer<typeof TacticKindSchema>;

/** Request payload for full scam threat analysis. */
export const AnalyzeThreatRequestSchema = z.object({
  content: z
    .string()
    .trim()
    .min(8, 'Enter at least 8 characters of message, email, offer, or URL text.')
    .max(4000, 'Content cannot exceed 4,000 characters.'),
  claimedSenderOrUrl: z.string().trim().max(320).optional().default(''),
  channel: ThreatChannelSchema.default('auto'),
  audience: AudienceRoleSchema.default('self'),
  exposure: ExposureStageSchema.default('not_clicked'),
  locale: LocaleSchema.default('en'),
});
export type AnalyzeThreatRequest = z.infer<typeof AnalyzeThreatRequestSchema>;

/** Detected forensic signal from a strategy rule. */
export const ThreatSignalSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  severity: z.enum(['high', 'medium', 'low']),
  tactic: TacticKindSchema,
  weight: z.number().int().min(0).max(100),
  explanation: z.string().min(1),
  matchedQuote: z.string().min(1),
});
export type ThreatSignal = z.infer<typeof ThreatSignalSchema>;

/** URL forensic extraction and domain check item. */
export const UrlFindingSchema = z.object({
  rawUrl: z.string().min(1),
  hostname: z.string().min(1),
  protocol: z.string().min(1),
  path: z.string(),
  riskScore: z.number().int().min(0).max(100),
  verdict: RiskVerdictSchema,
  impersonatedBrand: z.string().nullable(),
  flags: z.array(
    z.object({
      id: z.string().min(1),
      label: z.string().min(1),
      severity: z.enum(['high', 'medium', 'low']),
      detail: z.string().min(1),
    }),
  ),
});
export type UrlFinding = z.infer<typeof UrlFindingSchema>;

/** Ordered actionable prevention or recovery step. */
export const ActionStepSchema = z.object({
  id: z.string().min(1),
  priority: z.enum(['immediate', 'verify', 'prevent']),
  title: z.string().min(1),
  detail: z.string().min(1),
  officialLinkLabel: z.string().optional(),
  officialLinkHref: z.string().optional(),
});
export type ActionStep = z.infer<typeof ActionStepSchema>;

/** Structured schema enforced on Gemini AI output before merging. */
export const AiExplanationPayloadSchema = z.object({
  headlineSummary: z.string().trim().min(10).max(240),
  plainLanguageWhy: z.string().trim().min(20).max(700),
  manipulationSummary: z.string().trim().min(10).max(320),
  verifiedQuotes: z.array(z.string().trim().min(2).max(160)).max(5),
  familyShareTip: z.string().trim().min(10).max(240),
});
export type AiExplanationPayload = z.infer<typeof AiExplanationPayloadSchema>;

/** Full response returned by POST /api/analyze. */
export const AnalyzeThreatResponseSchema = z.object({
  analysisId: z.string().min(1),
  detectedChannel: ThreatChannelSchema,
  riskScore: z.number().int().min(0).max(100),
  verdict: RiskVerdictSchema,
  confidenceLabel: z.enum(['High', 'Moderate', 'Baseline']),
  signals: z.array(ThreatSignalSchema),
  urlFindings: z.array(UrlFindingSchema),
  tacticBreakdown: z.array(
    z.object({
      tactic: TacticKindSchema,
      score: z.number().int().min(0).max(100),
      active: z.boolean(),
    }),
  ),
  actionPlan: z.array(ActionStepSchema),
  explanation: AiExplanationPayloadSchema,
  explanationSource: z.enum(['gemini-ai', 'deterministic-fallback']),
  modelUsed: z.string().min(1),
  cacheHit: z.boolean(),
  analyzedAtIso: z.string().min(1),
});
export type AnalyzeThreatResponse = z.infer<typeof AnalyzeThreatResponseSchema>;

/** Request payload for dedicated URL forensic inspection. */
export const InspectUrlRequestSchema = z.object({
  url: z
    .string()
    .trim()
    .min(4, 'Enter a website URL or domain to inspect.')
    .max(512, 'URL cannot exceed 512 characters.'),
  claimedBrand: z.string().trim().max(80).optional().default(''),
  locale: LocaleSchema.default('en'),
});
export type InspectUrlRequest = z.infer<typeof InspectUrlRequestSchema>;

/** Response payload for POST /api/inspect-url. */
export const InspectUrlResponseSchema = z.object({
  finding: UrlFindingSchema,
  safeGuidance: z.array(ActionStepSchema),
  anatomy: z.object({
    schemeLabel: z.string(),
    subdomainLabel: z.string(),
    registrableDomain: z.string(),
    tldLabel: z.string(),
    queryLabel: z.string(),
  }),
});
export type InspectUrlResponse = z.infer<typeof InspectUrlResponseSchema>;

/** Anonymous aggregate telemetry summary (contains zero personal text). */
export const TelemetrySummarySchema = z.object({
  totalScans: z.number().int().min(0),
  highRiskCount: z.number().int().min(0),
  suspiciousCount: z.number().int().min(0),
  safeCount: z.number().int().min(0),
  channelCounts: z.record(z.string(), z.number().int().min(0)),
});
export type TelemetrySummary = z.infer<typeof TelemetrySummarySchema>;

/** Prevention drill scenario presented to users. */
export interface DrillScenario {
  readonly id: string;
  readonly channel: Exclude<ThreatChannel, 'auto'>;
  readonly prompt: string;
  readonly sender: string;
  readonly isScam: boolean;
  readonly keyRedFlag: string;
  readonly explanation: string;
}
