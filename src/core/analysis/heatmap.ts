import chalk from 'chalk';

interface FileRisk {
  file: string;
  score: number;
  level: 'HIGH' | 'MED' | 'LOW';
}

interface HeatmapInput {
  diff: string;
  changedFiles: string[];
}

/**
 * Generate a visual heatmap of file-by-file risk.
 */
export function generateHeatmap(input: HeatmapInput): FileRisk[] {
  const { diff, changedFiles } = input;
  const fileRisks: FileRisk[] = [];

  changedFiles.forEach(file => {
    let score = 0;
    const fileLower = file.toLowerCase();

    // File path patterns
    if (fileLower.includes('auth') || fileLower.includes('session') || fileLower.includes('permission')) {
      score += 4;
    }
    if (fileLower.includes('db') || fileLower.includes('database') || fileLower.includes('migration')) {
      score += 3;
    }
    if (fileLower.includes('config') || fileLower.includes('env')) {
      score += 2;
    }
    if (fileLower.match(/\.(sql|sh|bash)$/)) {
      score += 3;
    }

    // Extract file-specific diff
    const filePattern = new RegExp(`diff --git a/${file}.*?(?=diff --git|$)`, 's');
    const fileMatch = diff.match(filePattern);
    const fileDiff = fileMatch ? fileMatch[0] : '';

    // Keyword analysis in file's diff
    const keywords = {
      critical: /password|secret|token|api[_-]?key|private[_-]?key/gi,
      high: /auth|session|permission|database|sql|exec|eval/gi,
      medium: /config|env|migrate|deploy/gi,
    };

    if (fileDiff.match(keywords.critical)) {
      score += 4;
    }
    if (fileDiff.match(keywords.high)) {
      score += 2;
    }
    if (fileDiff.match(keywords.medium)) {
      score += 1;
    }

    // Diff size for this file
    const fileLines = fileDiff.split('\n');
    const additions = fileLines.filter(l => l.startsWith('+')).length;
    const deletions = fileLines.filter(l => l.startsWith('-')).length;
    const fileChangeSize = additions + deletions;

    if (fileChangeSize > 100) {
      score += 2;
    } else if (fileChangeSize > 50) {
      score += 1;
    }

    // Determine level
    let level: 'HIGH' | 'MED' | 'LOW';
    if (score >= 6) {
      level = 'HIGH';
    } else if (score >= 3) {
      level = 'MED';
    } else {
      level = 'LOW';
    }

    fileRisks.push({ file, score, level });
  });

  // Sort by score descending
  fileRisks.sort((a, b) => b.score - a.score);

  return fileRisks;
}

/**
 * Render heatmap as colored terminal output.
 */
export function renderHeatmap(fileRisks: FileRisk[]): string {
  if (fileRisks.length === 0) {
    return chalk.dim('No files changed');
  }

  const lines = [chalk.bold.yellow('REVIEW HEATMAP')];

  // Show top 10 files
  fileRisks.slice(0, 10).forEach(({ file, score, level }) => {
    const barLength = 10;
    const filled = Math.min(Math.round((score / 10) * barLength), barLength);
    const empty = barLength - filled;
    const bar = '█'.repeat(filled) + '░'.repeat(empty);

    const coloredBar = level === 'HIGH' ? chalk.red(bar) : level === 'MED' ? chalk.yellow(bar) : chalk.green(bar);
    const levelLabel = level === 'HIGH' ? chalk.red(level) : level === 'MED' ? chalk.yellow(level) : chalk.green(level);

    lines.push(`${file.padEnd(30, ' ')}  ${coloredBar}  ${levelLabel}`);
  });

  return lines.join('\n');
}
