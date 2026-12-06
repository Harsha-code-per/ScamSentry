/**
 * Hono HTTP application factory assembling security middleware, API routes, and static client assets.
 * Decoupled from Node process startup so HTTP integration tests run cleanly against app.request().
 * Collaborators: src/server/middleware/*, src/server/features/*
 * Governs: SECURITY.md › Middleware Pipeline, EFFICIENCY.md › Compression & Caching
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { HTTP_STATUS } from './config/http.js';
import { IMMUTABLE_ASSET_MAX_AGE_SECONDS } from './config/limits.js';
import { createHealthRoutes } from './features/health/routes.js';
import { createPreventionRoutes } from './features/prevention-drill/routes.js';
import { createAnalyzeRoutes } from './features/scam-analysis/routes.js';
import { createUrlInspectionRoutes } from './features/url-forensics/routes.js';
import type { Logger } from './lib/logger.js';
import { createErrorHandler, createNotFoundHandler } from './middleware/error-handler.js';
import { rateLimitMiddleware, type RateLimitOptions } from './middleware/rate-limit.js';
import { sameOriginMiddleware } from './middleware/same-origin.js';
import { securityHeadersMiddleware } from './middleware/security-headers.js';
import type { TelemetryRepositoryPort, ThreatExplainerPort } from './types/ports.js';

/** Dependencies required to construct the Hono application. */
export interface AppDependencies {
  readonly explainer: ThreatExplainerPort;
  readonly telemetry: TelemetryRepositoryPort;
  readonly logger: Logger;
  readonly allowedOrigins?: readonly string[];
  readonly clientDistDir?: string;
  readonly rateLimit?: RateLimitOptions;
}

function mountStaticFrontend(app: Hono, distDir: string): void {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!existsSync(indexHtmlPath)) {
    return;
  }
  const indexHtml = readFileSync(indexHtmlPath, 'utf8');
  app.use('/assets/*', async (ctx, next) => {
    await next();
    ctx.header(
      'Cache-Control',
      `public, max-age=${String(IMMUTABLE_ASSET_MAX_AGE_SECONDS)}, immutable`,
    );
  });
  app.use('/assets/*', serveStatic({ root: distDir }));
  app.use('/favicon.svg', serveStatic({ root: distDir }));
  app.get('*', (ctx) => ctx.html(indexHtml, HTTP_STATUS.OK));
}

/** Construct a fully configured Hono application instance. */
export function createApp(deps: AppDependencies): Hono {
  const app = new Hono();
  const distDir = deps.clientDistDir ?? path.resolve(process.cwd(), 'dist/client');

  app.use('*', compress());
  app.use('*', securityHeadersMiddleware());
  app.use('/api/*', sameOriginMiddleware(deps.allowedOrigins ?? []));
  app.use('/api/*', rateLimitMiddleware(deps.rateLimit));

  app.onError(createErrorHandler(deps.logger));

  app.route('/api/health', createHealthRoutes(deps.explainer));
  app.route(
    '/api/analyze',
    createAnalyzeRoutes({ explainer: deps.explainer, telemetry: deps.telemetry }),
  );
  app.route('/api/inspect-url', createUrlInspectionRoutes());
  app.route('/api/prevention', createPreventionRoutes(deps.telemetry));
  app.all('/api/*', createNotFoundHandler());

  mountStaticFrontend(app, distDir);
  app.notFound(createNotFoundHandler());
  return app;
}
