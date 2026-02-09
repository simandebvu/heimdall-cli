import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';

interface RisksOptions {
  base?: string;
  head?: string;
}

export async function risksCommand(options: RisksOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });
    const report = renderSummaryReport({ diff, title: 'Risk Assessment', focusRisks: true });
    console.log(report);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}
