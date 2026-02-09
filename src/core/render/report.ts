import chalk from 'chalk';
import boxen from 'boxen';
import { calculateRiskScore } from '../analysis/riskScoring.js';
import { generateHeatmap, renderHeatmap } from '../analysis/heatmap.js';
import { generateRiskReceipts, renderReceipts } from '../analysis/receipts.js';
import { suggestCriticalTest } from '../analysis/testSuggestions.js';
import { renderRiskScore, renderVerdict, sectionHeader } from './animations.js';

interface RenderOptions {
  diff: {
    diff: string;
    baseRef: string;
    headRef: string;
  };
  title?: string;
  focusRisks?: boolean;
}

interface Analysis {
  changedFiles: string[];
  whatChanged: string[];
  whyChanged: string[];
  reviewPoints: string[];
  risks: string[];
}

/**
 * Analyze diff using keyword-based heuristics (deterministic, no AI).
 */
function analyzeDiff(diffText: string): Analysis {
  const lines = diffText.split('\n');
  const changedFiles: string[] = [];
  const whatChanged: string[] = [];
  const whyChanged: string[] = [];
  const reviewPoints: string[] = [];
  const risks: string[] = [];

  // Extract changed files
  for (const line of lines) {
    if (line.startsWith('diff --git')) {
      const match = line.match(/b\/(.+)$/);
      if (match) {
        changedFiles.push(match[1]);
      }
    }
  }

  const diffLower = diffText.toLowerCase();

  // Categorize based on keywords
  if (diffLower.includes('auth') || diffLower.includes('login') || diffLower.includes('session')) {
    whatChanged.push('Authentication/session handling modified');
    whyChanged.push('Updating authentication logic or session management');
    reviewPoints.push('Verify authentication flows and session security');
    risks.push('Authentication changes require careful testing to prevent lockouts');
  }

  if (diffLower.includes('password') || diffLower.includes('secret') || diffLower.includes('token') || diffLower.includes('api_key')) {
    whatChanged.push('Credential or secret handling changed');
    risks.push('⚠️  CRITICAL: Verify no secrets are hardcoded or exposed');
    reviewPoints.push('Check for secure credential storage and transmission');
  }

  if (diffLower.includes('env') || diffLower.includes('config')) {
    whatChanged.push('Configuration or environment handling updated');
    whyChanged.push('Adjusting application configuration');
    reviewPoints.push('Review environment variable usage and defaults');
  }

  if (diffLower.includes('database') || diffLower.includes('db') || diffLower.includes('sql') || diffLower.includes('query')) {
    whatChanged.push('Database queries or schema modified');
    whyChanged.push('Updating data access patterns or schema');
    reviewPoints.push('Check for SQL injection vulnerabilities and query performance');
    risks.push('Database changes may require migrations or affect data integrity');
  }

  if (diffLower.includes('api') || diffLower.includes('endpoint') || diffLower.includes('route')) {
    whatChanged.push('API endpoints or routes changed');
    whyChanged.push('Modifying API surface or request handling');
    reviewPoints.push('Verify input validation and error handling');
  }

  if (diffLower.includes('test') || diffLower.includes('spec')) {
    whatChanged.push('Test coverage modified');
    whyChanged.push('Adding or updating test cases');
  }

  if (diffLower.includes('docker') || diffLower.includes('deploy') || diffLower.includes('ci')) {
    whatChanged.push('Infrastructure or deployment configuration changed');
    reviewPoints.push('Verify deployment process and environment consistency');
  }

  // Fallback if no patterns matched
  if (whatChanged.length === 0) {
    whatChanged.push(`${changedFiles.length} file(s) modified`);
    whyChanged.push('General code improvements or bug fixes');
    reviewPoints.push('Review changed files for logic errors and edge cases');
  }

  if (risks.length === 0) {
    risks.push('No high-risk patterns detected');
  }

  return { changedFiles, whatChanged, whyChanged, reviewPoints, risks };
}

/**
 * Render a formatted terminal report with 4 sections.
 */
export function renderSummaryReport(options: RenderOptions): string {
  const { diff, title = 'Summary', focusRisks = false } = options;
  const analysis = analyzeDiff(diff.diff);

  // Calculate risk score
  const riskScore = calculateRiskScore({
    diff: diff.diff,
    changedFiles: analysis.changedFiles,
  });

  // Generate heatmap
  const fileRisks = generateHeatmap({
    diff: diff.diff,
    changedFiles: analysis.changedFiles,
  });

  // Generate risk receipts
  const receipts = generateRiskReceipts({
    diff: diff.diff,
    changedFiles: analysis.changedFiles,
  });

  // Generate test suggestion
  const testSuggestion = suggestCriticalTest({
    diff: diff.diff,
    changedFiles: analysis.changedFiles,
  });

  const sections: string[] = [];

  // Heimdall Verdict Banner (with gradient colors)
  const verdictContent =
    chalk.bold.white('HEIMDALL VERDICT: ') + renderVerdict(riskScore.verdict, riskScore.score) + '\n' +
    chalk.white('Risk: ') + renderRiskScore(riskScore.score) +
    chalk.dim('  |  ') +
    chalk.white(`Blast Radius: ${riskScore.blastRadius}`) +
    chalk.dim('  |  ') +
    chalk.white(`Confidence: ${Math.round(riskScore.confidence * 100)}%`);
  sections.push(verdictContent + '\n');

  // Header
  const header = boxen(
    chalk.bold.cyan(`Heimdall ${title}\n`) +
    chalk.gray(`${diff.baseRef}..${diff.headRef}`),
    {
      padding: 1,
      borderColor: 'cyan',
      borderStyle: 'round',
    }
  );
  sections.push(header);

  // Heatmap
  sections.push('\n' + renderHeatmap(fileRisks));
  sections.push('');

  // Files changed
  if (analysis.changedFiles.length > 0) {
    sections.push(chalk.bold('\nFiles Changed:'));
    analysis.changedFiles.slice(0, 10).forEach(file => {
      sections.push(chalk.dim(`  • ${file}`));
    });
    if (analysis.changedFiles.length > 10) {
      sections.push(chalk.dim(`  ... and ${analysis.changedFiles.length - 10} more`));
    }
  }

  // Section 1: What Changed
  sections.push(chalk.bold.green('\n1. What Changed (System-Level)'));
  analysis.whatChanged.forEach(item => {
    sections.push(`  • ${item}`);
  });

  // Section 2: Why It Likely Changed
  sections.push(chalk.bold.blue('\n2. Why It Likely Changed (Intent)'));
  analysis.whyChanged.forEach(item => {
    sections.push(`  • ${item}`);
  });

  // Section 3: What to Review Carefully
  sections.push(chalk.bold.yellow('\n3. What to Review Carefully'));
  analysis.reviewPoints.forEach(item => {
    sections.push(`  • ${item}`);
  });

  // Section 4: Risk & Security Notes
  sections.push(chalk.bold.red('\n4. Risk & Security Notes'));
  analysis.risks.forEach(item => {
    sections.push(`  • ${item}`);
  });

  // Risk Receipts
  sections.push('\n' + renderReceipts(receipts));
  sections.push('');

  // The One Test I'd Demand
  if (testSuggestion) {
    sections.push(chalk.bold.magenta('\nTHE ONE TEST I\'D DEMAND'));
    sections.push(chalk.cyan(`  ${testSuggestion.test}`));
    sections.push(chalk.dim(`  Why: ${testSuggestion.reason}`));
    sections.push('');
  }

  // Footer note
  if (!focusRisks) {
    sections.push(
      chalk.dim('\n💡 For deeper analysis, Copilot CLI integration coming soon')
    );
  }

  return sections.join('\n') + '\n';
}
