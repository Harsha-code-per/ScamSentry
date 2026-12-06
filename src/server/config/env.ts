/**
 * Twelve-Factor runtime environment configuration validated once at startup with Zod.
 * Ensures invalid configuration fails fast with clear diagnostics and never leaks secrets.
 * Collaborators: src/server/index.ts, src/server/lib/logger.ts
 * Governs: SECURITY.md › Secrets & Configuration
 */
import { z } from 'zod';

const EnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  GEMINI_API_KEY: z.string().trim().optional().default(''),
  ALLOWED_ORIGINS: z.string().trim().optional().default(''),
  TELEMETRY_STORE_PATH: z.string().trim().optional().default(''),
});

/** Validated runtime environment shape. */
export type AppEnv = z.infer<typeof EnvSchema>;

/** Parse and validate environment variables from a raw record. */
export function parseEnv(raw: Record<string, string | undefined>): AppEnv {
  return EnvSchema.parse(raw);
}
