import { getDiff } from '../core/git/diff.js';
import { renderPRDescription } from '../core/render/prDescription.js';

interface DescribeOptions {
  base?: string;
  head?: string;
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
    const analysis = analyzeDiff(diff.diff);
    const prDescription = renderPRDescription({ diff, ...analysis });
    console.log(prDescription);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}
