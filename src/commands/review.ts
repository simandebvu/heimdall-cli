import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';
import { startInteractiveSession } from '../core/copilot/interactive.js';

interface ReviewOptions {
  base?: string;
  head?: string;
  interactive?: boolean;
}

/**
 * Review command - enhanced summary with optional interactive mode.
 */
export async function reviewCommand(options: ReviewOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });
    const report = renderSummaryReport({ diff, title: 'Code Review' });
    console.log(report);

    // Enter interactive mode if requested
    if (options.interactive) {
      await startInteractiveSession({
        diff: diff.diff,
        analysis: report,
        baseRef: diff.baseRef,
        headRef: diff.headRef,
      });
    } else {
      // Suggest interactive mode
      const chalk = (await import('chalk')).default;
      console.log(chalk.dim('\n💡 Tip: Run with --interactive to ask questions about these changes'));
      console.log(chalk.dim('   heimdall review --interactive\n'));
    }
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}
