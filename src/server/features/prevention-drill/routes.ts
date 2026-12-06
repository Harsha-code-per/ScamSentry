/**
 * HTTP routes serving bilingual prevention drills and anonymous aggregate telemetry counters.
 * Collaborators: src/server/features/prevention-drill/service.ts, src/server/types/ports.ts
 * Governs: PROBLEM_ALIGNMENT.md › Prevention & Community Signal
 */
import { Hono } from 'hono';
import { LocaleSchema } from '../../../shared/types/contracts.js';
import { HTTP_STATUS } from '../../config/http.js';
import type { TelemetryRepositoryPort } from '../../types/ports.js';
import { getPreventionDrills } from './service.js';

/** Create routes for interactive scam drills and anonymous scan counters. */
export function createPreventionRoutes(telemetry: TelemetryRepositoryPort): Hono {
  const routes = new Hono();
  routes.get('/drills', (ctx) => {
    const parsedLocale = LocaleSchema.safeParse(ctx.req.query('locale'));
    const locale = parsedLocale.success ? parsedLocale.data : 'en';
    return ctx.json({ drills: getPreventionDrills(locale) }, HTTP_STATUS.OK);
  });

  routes.get('/telemetry', async (ctx) => {
    const summary = await telemetry.getSummary();
    return ctx.json(summary, HTTP_STATUS.OK);
  });

  return routes;
}
