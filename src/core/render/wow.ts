import chalk from 'chalk';
import { calculateRiskScore } from '../analysis/riskScoring.js';
import { generateHeatmap } from '../analysis/heatmap.js';

interface WowInput {
  diff: {
    diff: string;
    baseRef: string;
    headRef: string;
  };
  changedFiles: string[];
}

/**
 * Ultra-compact "Twitter screenshot mode".
 * Verdict + heatmap + 3 bullets max per section.
 */
export function renderWowMode(input: WowInput): string {
  const { diff, changedFiles } = input;

  // Calculate risk score
  const riskScore = calculateRiskScore({
    diff: diff.diff,
    changedFiles,
  });

  // Generate heatmap (top 5 only)
  const fileRisks = generateHeatmap({
    diff: diff.diff,
    changedFiles,
  });

  const sections: string[] = [];

  // Verdict line (the star of the show)
  const riskBar = '█'.repeat(Math.round(riskScore.score)) + '░'.repeat(10 - Math.round(riskScore.score));
  sections.push(chalk.bold.white(`HEIMDALL VERDICT:  ${riskScore.verdict}`));
  sections.push(chalk.white(`Risk: ${riskBar} ${riskScore.score}/10`) +
    chalk.dim(`  |  `) +
    chalk.white(`Blast Radius: ${riskScore.blastRadius}`) +
    chalk.dim(`  |  `) +
    chalk.white(`Confidence: ${Math.round(riskScore.confidence * 100)}%`));
  sections.push('');

  // Compact heatmap (top 5 files)
  if (fileRisks.length > 0) {
    sections.push(chalk.bold.yellow('REVIEW HEATMAP'));
    fileRisks.slice(0, 5).forEach(({ file, score, level }) => {
      const barLength = 10;
      const filled = Math.min(Math.round((score / 10) * barLength), barLength);
      const empty = barLength - filled;
      const bar = '█'.repeat(filled) + '░'.repeat(empty);
      const coloredBar = level === 'HIGH' ? chalk.red(bar) : level === 'MED' ? chalk.yellow(bar) : chalk.green(bar);
      const levelLabel = level === 'HIGH' ? chalk.red(level) : level === 'MED' ? chalk.yellow(level) : chalk.green(level);

      // Shorten file name if too long
      const displayFile = file.length > 30 ? '...' + file.slice(-27) : file;
      sections.push(`${displayFile.padEnd(30, ' ')}  ${coloredBar}  ${levelLabel}`);
    });
    sections.push('');
  }

  // Key signals (max 3)
  if (riskScore.signals.length > 0) {
    sections.push(chalk.bold.cyan('KEY SIGNALS'));
    riskScore.signals.slice(0, 3).forEach(signal => {
      sections.push(chalk.dim(`• ${signal}`));
    });
  }

  return sections.join('\n') + '\n';
}
