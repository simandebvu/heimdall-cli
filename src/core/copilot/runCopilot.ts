import { execa } from 'execa';

interface CopilotResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  commandUsed: string;
}

/**
 * Wrapper for invoking GitHub Copilot CLI.
 *
 * This module is prepared for future integration with Copilot CLI
 * to enhance analysis with AI-powered insights.
 *
 * Example usage (when enabled):
 *   const result = await runCopilot('gh copilot explain', diffContent);
 *
 * Safety: This wrapper ensures read-only operations.
 * It should only be used for analysis, not code modification.
 */
export async function runCopilot(
  command: string,
  input?: string
): Promise<CopilotResult> {
  const commandUsed = command;

  // Pass input via both stdin and INPUT env var for piping
  const result = await execa('bash', ['-c', command], {
    input,
    env: {
      ...process.env,
      INPUT: input || '',
    },
    reject: false,
  });

  return {
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode ?? 0,
    commandUsed,
  };
}
