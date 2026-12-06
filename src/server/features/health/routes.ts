/**
 * Health check route reporting live AI readiness without exposing configuration secrets.
 * Uses /api/health rather than /healthz because Cloud Run reserves /healthz.
 * Collaborators: src/server/types/ports.ts, src/server/config/http.ts
 * Governs: EFFICIENCY.md › Health & Scaling
 */
import { Hono } from 'hono';
import { HTTP_STATUS } from '../../config/http.js';
import type { ThreatExplainerPort } from '../../types/ports.js';

/** Create health routes backed by the active ThreatExplainerPort. */
export function createHealthRoutes(explainer: ThreatExplainerPort): Hono {
  const routes = new Hono();
  routes.get('/', (ctx) =>
    ctx.json(
      {
        status: 'ok',
        aiLiveConfigured: explainer.isLiveConfigured(),
        engineVersion: '1.0.0',
      },
      HTTP_STATUS.OK,
    ),
  );
  return routes;
}
