import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';
import { enhanceWithCopilot, renderCopilotSection } from '../core/copilot/enhancer.js';
import { getCopilotNotAvailableMessage } from '../core/copilot/config.js';
import { withSpinner, divider } from '../core/render/animations.js';
import chalk from 'chalk';

interface SummaryOptions {
  base?: string;
  head?: string;
  ai?: boolean;
}

export async function summaryCommand(options: SummaryOptions): Promise<void> {
  try {
    console.log(divider('━', 60));
    console.log(chalk.bold.cyan('  🛡️  HEIMDALL CODE ANALYSIS'));
    console.log(divider('━', 60) + '\n');

    const diff = await withSpinner(
      'Analyzing changes',
      async () => await getDiff({ baseRef: options.base, headRef: options.head })
    );
    const report = renderSummaryReport({ diff });
    console.log('\n' + report);

    // Add Copilot enhancement if requested
    if (options.ai) {
      const enhanced = await withSpinner(
        'Enhancing with Copilot CLI',
        async () => await enhanceWithCopilot({
          diff: diff.diff,
          baseRef: diff.baseRef,
          headRef: diff.headRef,
        })
      );

      if (enhanced.available) {
        console.log(renderCopilotSection(enhanced));
      } else {
        console.log('\n' + getCopilotNotAvailableMessage());
      }
    }

    console.log('\n' + divider('━', 60));
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}
