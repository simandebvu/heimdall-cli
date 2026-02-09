import { getDiff } from '../core/git/diff.js';
import { renderSummaryReport } from '../core/render/report.js';

interface ExplainOptions {
  base?: string;
  head?: string;
  audience?: 'junior' | 'security' | 'pm';
}

/**
 * Tailor explanation based on audience persona.
 */
function tailorForAudience(analysis: any, audience: 'junior' | 'security' | 'pm' | undefined): string {
  const sections: string[] = [];

  if (audience === 'junior') {
    // Junior dev: minimal jargon, more context
    sections.push('## Explanation for Junior Developers\n');
    sections.push('### What happened in this change?\n');

    if (analysis.changedFiles.length > 0) {
      sections.push(`This change modifies ${analysis.changedFiles.length} file(s):\n`);
      analysis.changedFiles.slice(0, 5).forEach((file: string) => {
        sections.push(`- \`${file}\``);
      });
      sections.push('');
    }

    sections.push('### Why does this matter?\n');
    sections.push('When code changes, we need to understand:');
    sections.push('1. **What** was changed (files, functions, logic)');
    sections.push('2. **Why** it was changed (fixing bugs, adding features)');
    sections.push('3. **What to watch for** when reviewing (potential issues)\n');

    sections.push('### Key things to check:\n');
    analysis.reviewPoints.forEach((point: string) => {
      sections.push(`- ${point}`);
    });

  } else if (audience === 'security') {
    // Security engineer: threat model lens
    sections.push('## Security Analysis\n');
    sections.push('### Threat Model Assessment\n');

    sections.push('**Attack Surface Changes:**');
    analysis.whatChanged.forEach((change: string) => {
      sections.push(`- ${change}`);
    });
    sections.push('');

    sections.push('**Security Review Priorities:**');
    analysis.reviewPoints.forEach((point: string) => {
      sections.push(`- ${point}`);
    });
    sections.push('');

    sections.push('**Risk Assessment:**');
    analysis.risks.forEach((risk: string) => {
      sections.push(`- ${risk}`);
    });
    sections.push('');

    sections.push('**Recommended Security Checks:**');
    sections.push('- Input validation and sanitization');
    sections.push('- Authentication/authorization boundaries');
    sections.push('- Sensitive data handling and logging');
    sections.push('- Error messages (no information leakage)');

  } else if (audience === 'pm') {
    // Product manager: impact and user-facing changes
    sections.push('## Product Impact Summary\n');
    sections.push('### What Changed (User Perspective)\n');

    analysis.whatChanged.forEach((change: string) => {
      sections.push(`- ${change}`);
    });
    sections.push('');

    sections.push('### Why This Change Was Made\n');
    analysis.whyChanged.forEach((why: string) => {
      sections.push(`- ${why}`);
    });
    sections.push('');

    sections.push('### Potential User Impact\n');
    sections.push('- Changes may affect user workflows or experience');
    sections.push('- Testing recommended before release');
    if (analysis.risks.some((r: string) => r.includes('CRITICAL'))) {
      sections.push('- **High priority**: Contains security-sensitive changes');
    }
    sections.push('');

    sections.push('### Deployment Considerations\n');
    analysis.reviewPoints.forEach((point: string) => {
      sections.push(`- ${point}`);
    });

  }

  return sections.join('\n');
}

export async function explainCommand(options: ExplainOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });

    if (options.audience) {
      // Use persona-based explanation
      const analysis = analyzeDiff(diff.diff);
      console.log(tailorForAudience(analysis, options.audience));
    } else {
      // Default report
      const report = renderSummaryReport({ diff, title: 'Explanation' });
      console.log(report);
    }
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}

// Helper function to analyze diff (duplicated from report.ts for now)
function analyzeDiff(diffText: string) {
  const lines = diffText.split('\n');
  const changedFiles: string[] = [];

  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      const match = line.match(/b\/(.+)$/);
      if (match) changedFiles.push(match[1]);
    }
  }

  const whatChanged = changedFiles.length > 0 ? [`${changedFiles.length} file(s) modified`] : ['No changes'];
  const whyChanged = ['Code improvements or updates'];
  const reviewPoints = ['Review logic and edge cases'];
  const risks = ['See detailed analysis for risk assessment'];

  return { changedFiles, whatChanged, whyChanged, reviewPoints, risks };
}
