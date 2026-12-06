import { describe, expect, it, vi } from 'vitest';
import { createLogger } from '../../../src/server/lib/logger.js';

describe('structured logger', () => {
  it('filters messages below configured log level and routes to appropriate console stream', () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const logger = createLogger('warn');
    logger.debug('skip_debug');
    logger.info('skip_info');
    logger.warn('emit_warn', { code: 1 });
    logger.error('emit_error', { code: 2 });

    expect(infoSpy).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledTimes(1);

    const debugLogger = createLogger('debug');
    debugLogger.debug('emit_debug');
    debugLogger.info('emit_info');
    expect(infoSpy).toHaveBeenCalledTimes(2);

    vi.restoreAllMocks();
  });
});
