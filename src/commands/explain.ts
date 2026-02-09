import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';

interface ExplainOptions {
  base?: string;
  head?: string;
}

export async function explainCommand(options: ExplainOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });
    const report = renderSummaryReport({ diff, title: 'Explanation' });
    console.log(report);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}
