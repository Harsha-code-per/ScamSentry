/**
 * Structured JSON logger with severity filtering.
 * This is the sole module permitted to emit to console streams, keeping logs parseable and leak-free.
 * Collaborators: src/server/index.ts, src/server/middleware/error-handler.ts
 * Governs: CODE_QUALITY.md › Observability
 */

/** Supported structured log severities. */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LEVEL_RANK: Readonly<Record<LogLevel, number>> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

interface LogRecord {
  readonly level: LogLevel;
  readonly event: string;
  readonly meta?: Record<string, unknown>;
}

/** Logger interface injected into server services and middleware. */
export interface Logger {
  debug(event: string, meta?: Record<string, unknown>): void;
  info(event: string, meta?: Record<string, unknown>): void;
  warn(event: string, meta?: Record<string, unknown>): void;
  error(event: string, meta?: Record<string, unknown>): void;
}

function writeLog(minLevel: LogLevel, record: LogRecord): void {
  if (LEVEL_RANK[record.level] < LEVEL_RANK[minLevel]) {
    return;
  }
  const entry = JSON.stringify({
    ts: new Date().toISOString(),
    level: record.level,
    event: record.event,
    ...(record.meta ?? {}),
  });
  if (record.level === 'error') {
    console.error(entry);
    return;
  }
  if (record.level === 'warn') {
    console.warn(entry);
    return;
  }
  console.info(entry);
}

/** Create a structured JSON logger honoring the configured minimum level. */
export function createLogger(minLevel: LogLevel = 'info'): Logger {
  return {
    debug: (event, meta) => {
      writeLog(minLevel, { level: 'debug', event, ...(meta ? { meta } : {}) });
    },
    info: (event, meta) => {
      writeLog(minLevel, { level: 'info', event, ...(meta ? { meta } : {}) });
    },
    warn: (event, meta) => {
      writeLog(minLevel, { level: 'warn', event, ...(meta ? { meta } : {}) });
    },
    error: (event, meta) => {
      writeLog(minLevel, { level: 'error', event, ...(meta ? { meta } : {}) });
    },
  };
}
