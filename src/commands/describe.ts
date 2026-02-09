import chalk from 'chalk';
import { getDiff } from '../core/git/diff.js';
import { renderPRDescription } from '../core/render/prDescription.js';
import { checkCopilotAvailability } from '../core/copilot/config.js';
import { runCopilot } from '../core/copilot/runCopilot.js';
import { withSpinner } from '../core/render/animations.js';

interface DescribeOptions {
  base?: string;
  head?: string;
  ai?: boolean;
  write?: boolean;
}

/**
 * Analyze diff and generate sections for PR description.
 */
function analyzeDiff(diffText: string) {
  const lines = diffText.split('\n');
  const changedFiles: string[] = [];

  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      const match = line.match(/b\/(.+)$/);
      if (match) changedFiles.push(match[1]);
    }
  }

  // Use simple heuristics (same as summary)
  const whatChanged = changedFiles.length > 0 ? [`${changedFiles.length} file(s) modified`] : ['No changes detected'];
  const whyChanged = ['Code improvements or bug fixes'];
  const reviewPoints = ['Review changed files for logic errors and edge cases'];
  const risks = ['See risk analysis above'];

  return { changedFiles, whatChanged, whyChanged, reviewPoints, risks };
}

export async function describeCommand(options: DescribeOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });

    // If AI mode requested, use Copilot CLI
    if (options.ai) {
      await generateAiPrDescription(diff.diff, options.write);
      return;
    }

    // Default: deterministic description
    const analysis = analyzeDiff(diff.diff);
    const prDescription = renderPRDescription({ diff, ...analysis });
    console.log(prDescription);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}

/**
 * Generate AI-powered PR description using Copilot CLI.
 */
async function generateAiPrDescription(diffText: string, writeToFile?: boolean): Promise<void> {
  // Check if Copilot is available
  const copilotConfig = await checkCopilotAvailability();
  if (!copilotConfig.available) {
    console.log(chalk.red('\n❌ Copilot CLI is required for AI-powered descriptions'));
    console.log(chalk.dim('\nInstall with:'));
    console.log(chalk.cyan('  npm install -g @github/copilot'));
    console.log(chalk.dim('or'));
    console.log(chalk.cyan('  brew install copilot-cli\n'));
    return;
  }

  // Generate PR description using Copilot
  const description = await withSpinner(
    'Generating AI-powered PR description',
    async () => {
      const prompt = `You are writing a GitHub Pull Request description. Analyze this git diff and create a professional PR description in markdown format.

Git Diff:
${diffText.slice(0, 8000)}

Generate a PR description with these sections:
1. ## Summary - Brief overview (2-3 sentences max)
2. ## Changes - Bullet list of key changes (5-7 items)
3. ## Testing - How to test these changes (concrete steps)
4. ## Notes - Any important context, breaking changes, or considerations

Keep it concise, professional, and actionable. Focus on WHAT changed and WHY (not implementation details).
Use present tense ("Adds", "Fixes", "Updates"). Be specific with file/component names.`;

      // Build command based on detected installation
      let result;
      if (copilotConfig.command === 'copilot') {
        const command = 'copilot --silent --allow-all';
        result = await runCopilot(command, prompt);
      } else {
        const command = 'echo "$INPUT" | gh copilot explain';
        result = await runCopilot(command, prompt);
      }

      if (result.exitCode === 0 && result.stdout) {
        return result.stdout.trim();
      }

      throw new Error(`Failed to generate PR description (exit code: ${result.exitCode})`);
    },
    'copilot'
  );

  // Display the result
  console.log('\n' + chalk.bold.cyan('╔════════════════════════════════════════════════╗'));
  console.log(chalk.bold.cyan('║') + chalk.bold.white('  AI-Generated PR Description                 ') + chalk.bold.cyan('║'));
  console.log(chalk.bold.cyan('╚════════════════════════════════════════════════╝\n'));
  console.log(description);
  console.log('\n' + chalk.dim('─'.repeat(50)) + '\n');

  // Write to file if requested
  if (writeToFile) {
    const fs = await import('fs');
    fs.writeFileSync('PR_DESCRIPTION.md', description);
    console.log(chalk.green('✔ Saved to PR_DESCRIPTION.md'));
    console.log(chalk.dim('  Ready to paste into your GitHub PR!\n'));
  } else {
    console.log(chalk.dim('💡 Tip: Add --write to save to PR_DESCRIPTION.md\n'));
  }
}
