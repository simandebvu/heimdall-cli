import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';

interface SummaryOptions {
  base?: string;
  head?: string;
}

export async function summaryCommand(options: SummaryOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });
    const report = renderSummaryReport({ diff });
    console.log(report);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}
