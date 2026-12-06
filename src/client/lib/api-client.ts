/**
 * Typed HTTP client communicating with ScamSentry Hono API endpoints.
 * Enforces explicit request timeouts with AbortSignal.timeout and extracts safe API error messages.
 * Collaborators: src/shared/types/contracts.ts, src/client/hooks/*
 * Governs: SECURITY.md › Same-Origin API Calls, CODE_QUALITY.md › Timeouts on Network Calls
 */
import type {
  AnalyzeThreatRequest,
  AnalyzeThreatResponse,
  DrillScenario,
  InspectUrlRequest,
  InspectUrlResponse,
  Locale,
  TelemetrySummary,
} from '../../shared/types/contracts.js';

const CLIENT_TIMEOUT_MS = 15_000;

/** Health status returned by GET /api/health. */
export interface HealthStatus {
  readonly status: string;
  readonly aiLiveConfigured: boolean;
  readonly engineVersion: string;
}

interface ErrorPayload {
  readonly error?: { readonly message?: string };
}

async function postJson<TRes>(url: string, body: unknown): Promise<TRes> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
  });
  const json = (await response.json()) as TRes & ErrorPayload;
  if (!response.ok) {
    throw new Error(json.error?.message ?? 'Request could not be completed.');
  }
  return json;
}

async function getJson<TRes>(url: string): Promise<TRes> {
  const response = await fetch(url, {
    method: 'GET',
    signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
  });
  const json = (await response.json()) as TRes & ErrorPayload;
  if (!response.ok) {
    throw new Error(json.error?.message ?? 'Unable to load requested data.');
  }
  return json;
}

/** Submit content and context for scam threat analysis. */
export function analyzeThreatApi(request: AnalyzeThreatRequest): Promise<AnalyzeThreatResponse> {
  return postJson<AnalyzeThreatResponse>('/api/analyze', request);
}

/** Submit a standalone URL or domain for forensic anatomy inspection. */
export function inspectUrlApi(request: InspectUrlRequest): Promise<InspectUrlResponse> {
  return postJson<InspectUrlResponse>('/api/inspect-url', request);
}

/** Fetch engine and live Gemini AI readiness status. */
export function fetchHealthApi(): Promise<HealthStatus> {
  return getJson<HealthStatus>('/api/health');
}

/** Fetch localized interactive prevention drills. */
export function fetchDrillsApi(locale: Locale): Promise<{ readonly drills: DrillScenario[] }> {
  return getJson<{ readonly drills: DrillScenario[] }>(`/api/prevention/drills?locale=${locale}`);
}

/** Fetch anonymous aggregate scan counters. */
export function fetchTelemetryApi(): Promise<TelemetrySummary> {
  return getJson<TelemetrySummary>('/api/prevention/telemetry');
}
