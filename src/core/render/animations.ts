import ora, { Ora } from 'ora';
import gradient from 'gradient-string';
import chalk from 'chalk';
import figlet from 'figlet';

/**
 * Visual enhancements for terminal output.
 * Makes Heimdall look professional and engaging.
 */

/**
 * Display animated banner on startup (optional).
 */
export function showBanner(): void {
  const banner = figlet.textSync('HEIMDALL', {
    font: 'Small',
    horizontalLayout: 'fitted',
  });

  // Use a more vibrant gradient
  const gradientBanner = gradient(['#667eea', '#764ba2', '#f093fb']);
  console.log(gradientBanner.multiline(banner));
  console.log(chalk.bold.cyan('         🛡️  Your Code Security Guardian\n'));
}

/**
 * Create an animated spinner for long operations.
 */
export function createSpinner(text: string, type: 'default' | 'copilot' = 'default'): Ora {
  if (type === 'copilot') {
    return ora({
      text: chalk.cyan(text) + chalk.dim(' (this may take 20-30s for complex analysis)'),
      spinner: 'bouncingBar',
      color: 'magenta',
    });
  }

  return ora({
    text,
    spinner: 'dots',
    color: 'cyan',
  });
}

/**
 * Show analysis progress with spinner.
 */
export async function withSpinner<T>(
  text: string,
  operation: () => Promise<T>,
  type: 'default' | 'copilot' = 'default'
): Promise<T> {
  const spinner = createSpinner(text, type);
  const startTime = Date.now();
  spinner.start();

  try {
    const result = await operation();
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    spinner.succeed(chalk.green(`${text}`) + chalk.dim(` (${elapsed}s)`));
    return result;
  } catch (error) {
    spinner.fail(chalk.red(`${text} failed`));
    throw error;
  }
}

/**
 * Render risk score with gradient colors.
 * Low risk = green, medium = yellow, high = red.
 */
export function renderRiskScore(score: number): string {
  const maxScore = 10;
  const bars = 10;
  const filled = Math.round((score / maxScore) * bars);
  const empty = bars - filled;

  // Create gradient from green -> yellow -> orange -> red based on score
  let gradientColors: string[];
  if (score >= 7) {
    gradientColors = ['#ff6b6b', '#ee5a6f', '#c44569']; // Red gradient
  } else if (score >= 4) {
    gradientColors = ['#feca57', '#ff9ff3', '#ff6348']; // Yellow to orange
  } else {
    gradientColors = ['#48dbfb', '#0abde3', '#00d2d3']; // Green/cyan gradient
  }

  const barGradient = gradient(gradientColors);
  const filledBar = barGradient('█'.repeat(filled));
  const emptyBar = chalk.dim('░'.repeat(empty));

  // Add pulsing effect to score number
  const scoreText = score >= 7 ? chalk.bold.red(score.toFixed(1)) :
                    score >= 4 ? chalk.bold.yellow(score.toFixed(1)) :
                    chalk.bold.cyan(score.toFixed(1));

  return `${filledBar}${emptyBar} ${scoreText}/10`;
}

/**
 * Render verdict with emoji and gradient.
 */
export function renderVerdict(verdict: string, score: number): string {
  let emoji: string;
  let gradientColors: string[];

  if (score >= 7) {
    emoji = '🔴';
    gradientColors = ['#ff6b6b', '#ee5a6f', '#c44569'];
  } else if (score >= 4) {
    emoji = '⚠️ ';
    gradientColors = ['#feca57', '#ff9ff3', '#ff6348'];
  } else {
    emoji = '✅';
    gradientColors = ['#1dd1a1', '#10ac84', '#00d2d3'];
  }

  const textGradient = gradient(gradientColors);
  return `${emoji} ${textGradient(verdict)}`;
}

/**
 * Create a divider line.
 */
export function divider(char = '━', length = 50): string {
  return chalk.dim(char.repeat(length));
}

/**
 * Render section header with style.
 */
export function sectionHeader(title: string): string {
  return chalk.bold.cyan(`\n${title.toUpperCase()}`);
}

/**
 * Animated typing effect for important messages.
 * (For terminal output - simplified version)
 */
export function typewriterEffect(text: string): void {
  // In terminal, we can't do true typewriter without complexity
  // So we just add a slight dramatic pause
  console.log(chalk.bold(text));
}

/**
 * Render confidence level with visual indicator.
 */
export function renderConfidence(confidence: number): string {
  const percentage = Math.round(confidence * 100);
  let indicator: string;

  if (confidence >= 0.7) {
    indicator = chalk.green('●●●');
  } else if (confidence >= 0.4) {
    indicator = chalk.yellow('●●○');
  } else {
    indicator = chalk.red('●○○');
  }

  return `${indicator} ${percentage}% confidence`;
}

/**
 * Render a fancy box around text.
 */
export function fancyBox(title: string, content: string[]): string {
  const width = 60;
  const top = chalk.cyan('┌' + '─'.repeat(width - 2) + '┐');
  const bottom = chalk.cyan('└' + '─'.repeat(width - 2) + '┘');
  const titleLine = chalk.cyan('│ ') + chalk.bold.white(title.padEnd(width - 4)) + chalk.cyan(' │');

  const contentLines = content.map(line => {
    const stripped = line.replace(/\x1b\[[0-9;]*m/g, ''); // Remove ANSI codes for length calc
    const padding = width - stripped.length - 4;
    return chalk.cyan('│ ') + line + ' '.repeat(Math.max(0, padding)) + chalk.cyan(' │');
  });

  return [top, titleLine, ...contentLines, bottom].join('\n');
}

/**
 * Create a progress indicator for file scanning.
 */
export function showProgress(current: number, total: number): string {
  const percentage = Math.round((current / total) * 100);
  const barLength = 30;
  const filled = Math.round((current / total) * barLength);
  const empty = barLength - filled;

  const bar = chalk.cyan('█'.repeat(filled)) + chalk.dim('░'.repeat(empty));
  return `${bar} ${percentage}% (${current}/${total} files)`;
}

/**
 * Pulse effect for high-priority items (simplified).
 */
export function highlightRisk(text: string, isHighRisk: boolean): string {
  if (isHighRisk) {
    return chalk.bgRed.white.bold(` ${text} `);
  }
  return text;
}

/**
 * Render a key-value pair with alignment.
 */
export function keyValue(key: string, value: string, color = chalk.white): string {
  const keyWidth = 20;
  const paddedKey = key.padEnd(keyWidth);
  return chalk.dim(paddedKey) + color(value);
}

/**
 * Dramatic reveal of the Heimdall verdict.
 * Shows the verdict with a box and emphasis.
 */
export function revealVerdict(verdict: string, score: number, blastRadius: string, confidence: number): string {
  const verdictText = renderVerdict(verdict, score);
  const riskScore = renderRiskScore(score);

  // Build the box with proper colors
  const borderChar = score >= 7 ? '═' : score >= 4 ? '═' : '═';
  const vertChar = score >= 7 ? '║' : score >= 4 ? '║' : '║';
  const colorFn = score >= 7 ? chalk.red : score >= 4 ? chalk.yellow : chalk.cyan;

  const width = 72;
  const top = colorFn(`╔${borderChar.repeat(width - 2)}╗`);
  const bottom = colorFn(`╚${borderChar.repeat(width - 2)}╝`);

  const makeLine = (content: string) => {
    // Strip ANSI codes to calculate real length
    const stripped = content.replace(/\x1b\[[0-9;]*m/g, '');
    const padding = Math.max(0, width - stripped.length - 4);
    return colorFn(vertChar) + ` ${content}${' '.repeat(padding)} ` + colorFn(vertChar);
  };

  const titleLine = makeLine(chalk.bold.white('HEIMDALL VERDICT'));
  const verdictLine = makeLine(verdictText);
  const dividerLine = colorFn(`${vertChar}${chalk.dim('─'.repeat(width - 2))}${vertChar}`);
  const riskLine = makeLine(chalk.white('Risk: ') + riskScore);
  const blastLine = makeLine(chalk.white('Blast Radius: ') + chalk.bold(blastRadius));
  const confLine = makeLine(chalk.white('Confidence: ') + chalk.bold(`${Math.round(confidence * 100)}%`));

  return '\n' + top + '\n' + titleLine + '\n' + verdictLine + '\n' + dividerLine + '\n' + riskLine + '\n' + blastLine + '\n' + confLine + '\n' + bottom + '\n';
}
