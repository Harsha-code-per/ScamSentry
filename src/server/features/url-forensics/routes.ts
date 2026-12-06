/**
 * HTTP routes for standalone website and domain forensic inspection (POST /api/inspect-url).
 * Collaborators: src/server/features/url-forensics/service.ts, src/server/middleware/validate.ts
 * Governs: PROBLEM_ALIGNMENT.md › Fraudulent Websites
 */
import { Hono } from 'hono';
import { InspectUrlRequestSchema } from '../../../shared/types/contracts.js';
import { HTTP_STATUS } from '../../config/http.js';
import { parseValidatedJson } from '../../middleware/validate.js';
import { inspectStandaloneUrl } from './service.js';

/** Create Hono routes for URL forensic inspection. */
export function createUrlInspectionRoutes(): Hono {
  const routes = new Hono();
  routes.post('/', async (ctx) => {
    const request = await parseValidatedJson(ctx, InspectUrlRequestSchema);
    const result = inspectStandaloneUrl(request);
    return ctx.json(result, HTTP_STATUS.OK);
  });
  return routes;
}
