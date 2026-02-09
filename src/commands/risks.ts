import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';
import { enhanceWithCopilot, renderCopilotSection } from '../core/copilot/enhancer.js';
import { getCopilotNotAvailableMessage } from '../core/copilot/config.js';

interface RisksOptions {
  base?: string;
  head?: string;
  ai?: boolean;
}

export async function risksCommand(options: RisksOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });
    const report = renderSummaryReport({ diff, title: 'Risk Assessment', focusRisks: true });
    console.log(report);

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
