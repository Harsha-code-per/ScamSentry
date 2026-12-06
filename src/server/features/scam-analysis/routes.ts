/**
 * HTTP routes for full scam threat analysis (POST /api/analyze).
 * Orchestrates schema validation, deterministic forensics, AI explanation, action planning, and anonymous telemetry.
 * Collaborators: src/server/features/scam-analysis/service.ts, src/server/features/action-planner/strategies/registry.ts
 * Governs: CODE_QUALITY.md › Facade Pattern, PROBLEM_ALIGNMENT.md › Detect, Explain & Prevent
 */
import { randomUUID } from 'node:crypto';
import { Hono, type Context } from 'hono';
import {
  AnalyzeThreatRequestSchema,
  type ActionStep,
  type AnalyzeThreatResponse,
} from '../../../shared/types/contracts.js';
import { HTTP_STATUS } from '../../config/http.js';
import { parseValidatedJson } from '../../middleware/validate.js';
import type {
  ExplainerResult,
  TelemetryRepositoryPort,
  ThreatExplainerPort,
} from '../../types/ports.js';
import { buildActionPlan } from '../action-planner/strategies/registry.js';
import { assessThreatDeterministic, type DeterministicThreatAssessment } from './service.js';

/** Dependencies injected into the scam-analysis HTTP router. */
export interface AnalyzeRoutesDeps {
  readonly explainer: ThreatExplainerPort;
  readonly telemetry: TelemetryRepositoryPort;
}

function assembleResponse(
  assessment: DeterministicThreatAssessment,
  explanationResult: ExplainerResult,
  actionPlan: readonly ActionStep[],
): AnalyzeThreatResponse {
  return {
    analysisId: randomUUID(),
    detectedChannel: assessment.detectedChannel,
    riskScore: assessment.riskScore,
    verdict: assessment.verdict,
    confidenceLabel: assessment.confidenceLabel,
    signals: [...assessment.signals],
    urlFindings: [...assessment.urlFindings],
    tacticBreakdown: [...assessment.tacticBreakdown],
    actionPlan: [...actionPlan],
    explanation: explanationResult.payload,
    explanationSource: explanationResult.source,
    modelUsed: explanationResult.modelUsed,
    cacheHit: explanationResult.cacheHit,
    analyzedAtIso: new Date().toISOString(),
  };
}

async function runAnalyzePipeline(ctx: Context, deps: AnalyzeRoutesDeps): Promise<Response> {
  const request = await parseValidatedJson(ctx, AnalyzeThreatRequestSchema);
  const assessment = assessThreatDeterministic(request);
  const explanationResult = await deps.explainer.explain({
    request,
    detectedChannel: assessment.detectedChannel,
    riskScore: assessment.riskScore,
    verdict: assessment.verdict,
    signals: assessment.signals,
    urlFindings: assessment.urlFindings,
  });
  const actionPlan = buildActionPlan({
    verdict: assessment.verdict,
    audience: request.audience,
    exposure: request.exposure,
    locale: request.locale,
  });
  await deps.telemetry.recordScan(assessment.verdict, assessment.detectedChannel);
  return ctx.json(assembleResponse(assessment, explanationResult, actionPlan), HTTP_STATUS.OK);
}

/** Create Hono routes for threat scanning. */
export function createAnalyzeRoutes(deps: AnalyzeRoutesDeps): Hono {
  const routes = new Hono();
  routes.post('/', (ctx) => runAnalyzePipeline(ctx, deps));
  return routes;
}
