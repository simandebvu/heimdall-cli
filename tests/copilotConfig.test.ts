import { describe, it, expect } from 'vitest';
import { checkCopilotAvailability, getCopilotNotAvailableMessage } from '../src/core/copilot/config.js';

describe('Copilot Configuration', () => {
  it('should check copilot availability without throwing', async () => {
    const config = await checkCopilotAvailability();
    expect(config).toHaveProperty('available');
    expect(config).toHaveProperty('path');
    expect(typeof config.available).toBe('boolean');
  });

  it('should return a helpful error message', () => {
    const message = getCopilotNotAvailableMessage();
    expect(message).toContain('gh extension install');
    expect(message.length).toBeGreaterThan(0);
  });

  it('should use default path if no env var set', async () => {
    const originalPath = process.env.HEIMDALL_COPILOT_PATH;
    delete process.env.HEIMDALL_COPILOT_PATH;

    const config = await checkCopilotAvailability();
    expect(config.path).toBe('gh');

    if (originalPath) {
      process.env.HEIMDALL_COPILOT_PATH = originalPath;
    }
  });

  it('should respect custom HEIMDALL_COPILOT_PATH', async () => {
    process.env.HEIMDALL_COPILOT_PATH = '/custom/path/gh';

    const config = await checkCopilotAvailability();
    expect(config.path).toBe('/custom/path/gh');

    delete process.env.HEIMDALL_COPILOT_PATH;
  });
});
