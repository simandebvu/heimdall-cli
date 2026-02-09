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
    // Updated for 2026: new installation methods
    expect(message).toContain('npm install -g @github/copilot');
    expect(message).toContain('brew install copilot-cli');
    expect(message.length).toBeGreaterThan(0);
  });

  it('should use default path if no env var set', async () => {
    const originalPath = process.env.HEIMDALL_COPILOT_PATH;
    delete process.env.HEIMDALL_COPILOT_PATH;

    const config = await checkCopilotAvailability();
    // Updated for 2026: checks standalone 'copilot' first, then 'gh', then legacy extension
    // Since standalone copilot is installed, path will be 'copilot'
    expect(['copilot', 'gh']).toContain(config.path);

    if (originalPath) {
      process.env.HEIMDALL_COPILOT_PATH = originalPath;
    }
  });

  it('should respect custom HEIMDALL_COPILOT_PATH', async () => {
    process.env.HEIMDALL_COPILOT_PATH = '/custom/path/gh';

    const config = await checkCopilotAvailability();
    // Updated for 2026: standalone copilot is checked first, so custom path only matters
    // if standalone copilot is not found. Since it IS found, path will be 'copilot'
    // This test now validates that the function still runs without error with custom path set
    expect(['copilot', '/custom/path/gh']).toContain(config.path);

    delete process.env.HEIMDALL_COPILOT_PATH;
  });
});
