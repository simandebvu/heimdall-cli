import chalk from 'chalk';
import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';
import { enhanceWithCopilot, renderCopilotSection } from '../core/copilot/enhancer.js';
import { getCopilotNotAvailableMessage, checkCopilotAvailability } from '../core/copilot/config.js';
import { generateRiskReceipts } from '../core/analysis/receipts.js';
import { runCopilot } from '../core/copilot/runCopilot.js';
import { withSpinner } from '../core/render/animations.js';

interface RisksOptions {
  base?: string;
  head?: string;
  ai?: boolean;
  fix?: boolean;
}

export async function risksCommand(options: RisksOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });
    const report = renderSummaryReport({ diff, title: 'Risk Assessment', focusRisks: true });
    console.log(report);

    // Generate AI fix suggestions if requested
    if (options.fix) {
      await generateFixSuggestions(diff.diff);
    }

    // Add Copilot enhancement if requested
    if (options.ai) {
      const enhanced = await enhanceWithCopilot({
        diff: diff.diff,
        baseRef: diff.baseRef,
        headRef: diff.headRef,
      });

      if (enhanced.available) {
        console.log(renderCopilotSection(enhanced));
      } else {
        console.log('\n' + getCopilotNotAvailableMessage());
      }
    }
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}

/**
 * Generate AI-powered fix suggestions for high-risk code patterns.
 */
async function generateFixSuggestions(diffText: string): Promise<void> {
  // Check if Copilot is available
  const copilotConfig = await checkCopilotAvailability();
  if (!copilotConfig.available) {
    console.log(chalk.yellow('\n⚠️  Copilot CLI required for AI fix suggestions'));
    console.log(chalk.dim('Install: npm install -g @github/copilot\n'));
    return;
  }

  // Get risk receipts to identify what needs fixing
  const receipts = generateRiskReceipts({ diff: diffText, changedFiles: [] });

  if (receipts.length === 0) {
    console.log(chalk.green('\n✅ No high-risk patterns detected - no fixes needed!\n'));
    return;
  }

  console.log(chalk.bold.cyan('\n╔═══════════════════════════════════════╗'));
  console.log(chalk.bold.cyan('║') + chalk.bold.white('  AI-Suggested Fixes                  ') + chalk.bold.cyan('║'));
  console.log(chalk.bold.cyan('╚═══════════════════════════════════════╝\n'));

  // Generate fix for each high-risk pattern
  for (const receipt of receipts.slice(0, 3)) { // Limit to top 3 for performance
    const fixSuggestion = await withSpinner(
      `Generating fix for: ${receipt.matched.slice(0, 50)}...`,
      async () => {
        const prompt = `You are a security expert reviewing code. A security risk was detected:

Risk: ${receipt.matched}
Context from diff:
${diffText.slice(0, 3000)}

Provide a concise, actionable fix. Include:
1. **Quick Fix** - One-liner summary
2. **Secure Code** - Show the corrected code (2-5 lines)
3. **Why** - Brief explanation of the security improvement

Be concise and practical. Focus on the specific issue.`;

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

        return 'Unable to generate fix suggestion';
      },
      'copilot'
    );

    // Display the fix
    console.log(chalk.red(`\n🔴 Risk: ${receipt.matched}`));
    console.log(chalk.dim('─'.repeat(50)));
    console.log(chalk.white(fixSuggestion));
    console.log(chalk.dim('─'.repeat(50)));
  }

  if (receipts.length > 3) {
    console.log(chalk.dim(`\n💡 ${receipts.length - 3} more risk(s) detected. Run interactively for full analysis.\n`));
  } else {
    console.log('');
  }
}
