import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';

interface AnalyzeOptions {
  base?: string;
  head?: string;
}

export async function analyzeCommand(options: AnalyzeOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });
    const report = renderSummaryReport({ diff, title: 'Deep Analysis' });
    console.log(report);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}
