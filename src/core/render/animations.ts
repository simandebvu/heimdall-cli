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
    font: 'ANSI Shadow',
    horizontalLayout: 'fitted',
  });

  console.log(gradient.pastel.multiline(banner));
  console.log(chalk.dim('  🛡️  Your code security guardian\n'));
}

/**
 * Create an animated spinner for long operations.
 */
export function createSpinner(text: string): Ora {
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
  operation: () => Promise<T>
): Promise<T> {
  const spinner = createSpinner(text);
  spinner.start();

  try {
    const result = await operation();
    spinner.succeed(chalk.green(text));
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

  // Create gradient from green -> yellow -> red
  let barColor: (text: string) => string;
  if (score >= 7) {
    barColor = (text) => chalk.red(text);
  } else if (score >= 4) {
    barColor = (text) => chalk.yellow(text);
  } else {
    barColor = (text) => chalk.green(text);
  }

  const filledBar = barColor('█'.repeat(filled));
  const emptyBar = chalk.dim('░'.repeat(empty));

  return `${filledBar}${emptyBar} ${chalk.bold(score.toFixed(1))}/10`;
}

/**
 * Render verdict with emoji and gradient.
 */
export function renderVerdict(verdict: string, score: number): string {
  let emoji: string;
  let colorFn: (text: string) => string;

  if (score >= 7) {
    emoji = '🔴';
    colorFn = (text) => chalk.red.bold(text);
  } else if (score >= 4) {
    emoji = '⚠️ ';
    colorFn = (text) => chalk.yellow.bold(text);
  } else {
    emoji = '✅';
    colorFn = (text) => chalk.green.bold(text);
  }

  return `${emoji} ${colorFn(verdict)}`;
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
