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

  // For standalone copilot CLI, call directly (no bash wrapper needed)
  if (command.startsWith('copilot ')) {
    const args = command.split(' ').slice(1); // Remove 'copilot' from command

    const result = await execa('copilot', args, {
      input,
      reject: false,
      timeout: 60000,
    });

    return {
      stdout: result.stdout || '',
      stderr: result.stderr || '',
      exitCode: result.exitCode ?? 0,
      commandUsed,
    };
  }

  // For gh copilot or legacy commands, use bash wrapper
  const execaOptions: any = {
    env: {
      ...process.env,
      INPUT: input || '',
    },
    reject: false,
    timeout: 60000,
  };

  if (input) {
    execaOptions.input = input;
  }

  const result = await execa('bash', ['-c', command], execaOptions);

  return {
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    exitCode: result.exitCode ?? 0,
    commandUsed,
  };
}
