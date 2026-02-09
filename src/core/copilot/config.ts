import { execa } from 'execa';

interface CopilotConfig {
  available: boolean;
  version?: string;
  path: string;
  command: 'copilot' | 'gh copilot' | 'gh';
}

/**
 * Check if GitHub Copilot CLI is available.
 * Supports three installation methods (in priority order):
 * 1. Standalone copilot CLI (2026+ npm/brew/winget installation)
 * 2. gh copilot wrapper (2026+ gh CLI integration)
 * 3. Legacy gh extension (pre-2026 deprecated method)
 */
export async function checkCopilotAvailability(): Promise<CopilotConfig> {
  // Method 1: Try standalone copilot CLI (new 2026 way)
  // Installation: npm install -g @github/copilot
  try {
    const copilotResult = await execa('copilot', ['--version'], { reject: false });
    if (copilotResult.exitCode === 0) {
      return {
        available: true,
        version: copilotResult.stdout.trim(),
        path: 'copilot',
        command: 'copilot',
      };
    }
  } catch {
    // Not found, try next method
  }

  // Method 2: Try gh copilot (wrapper around standalone)
  // Works if gh CLI is installed and copilot is available
  try {
    const ghCopilotResult = await execa('gh', ['copilot', '--version'], { reject: false });
    if (ghCopilotResult.exitCode === 0) {
      return {
        available: true,
        version: ghCopilotResult.stdout.trim(),
        path: 'gh',
        command: 'gh copilot',
      };
    }
  } catch {
    // Not found, try next method
  }

  // Method 3: Legacy gh extension check (for backwards compatibility)
  // Installation: gh extension install github/gh-copilot (deprecated)
  const customPath = process.env.HEIMDALL_COPILOT_PATH || 'gh';
  try {
    const result = await execa(customPath, ['--version'], { reject: false });
    if (result.exitCode === 0) {
      const extensionCheck = await execa(customPath, ['extension', 'list'], { reject: false });
      if (extensionCheck.stdout.includes('copilot')) {
        return {
          available: true,
          version: result.stdout.trim(),
          path: customPath,
          command: 'gh',
        };
      }
    }
  } catch {
    // Not found
  }

  return { available: false, path: 'copilot', command: 'copilot' };
}

export function getCopilotNotAvailableMessage(): string {
  return `GitHub Copilot CLI not available. Install with one of:
  - npm install -g @github/copilot (recommended)
  - brew install copilot-cli (macOS/Linux)
  - winget install GitHub.Copilot (Windows)

Falling back to deterministic analysis.`;
}
