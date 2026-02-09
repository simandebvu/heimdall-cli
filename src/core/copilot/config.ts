import { execa } from 'execa';

interface CopilotConfig {
  available: boolean;
  version?: string;
  path: string;
}

/**
 * Check if GitHub Copilot CLI is available.
 */
export async function checkCopilotAvailability(): Promise<CopilotConfig> {
  // Check for custom path in environment
  const customPath = process.env.HEIMDALL_COPILOT_PATH || 'gh';

  try {
    // Check if gh CLI is available
    const result = await execa(customPath, ['--version'], { reject: false });

    if (result.exitCode === 0) {
      // Check if copilot extension is installed
      const extensionCheck = await execa(customPath, ['extension', 'list'], { reject: false });

      if (extensionCheck.stdout.includes('copilot')) {
        return {
          available: true,
          version: result.stdout.trim(),
          path: customPath,
        };
      }
    }

    return { available: false, path: customPath };
  } catch {
    return { available: false, path: customPath };
  }
}

export function getCopilotNotAvailableMessage(): string {
  return 'GitHub Copilot CLI not available. Install with: gh extension install github/gh-copilot\nFalling back to deterministic analysis.';
}
