import chalk from 'chalk';
import boxen from 'boxen';
import { fetchPR, checkGitHubAuth, getCurrentRepo } from '../core/github/pr.js';
import { renderSummaryReport } from '../core/render/report.js';
import { startInteractiveSession } from '../core/copilot/interactive.js';

interface PROptions {
  interactive?: boolean;
}

/**
 * Analyze a GitHub PR by number.
 */
export async function prCommand(prNumber: string, options: PROptions): Promise<void> {
  try {
    // Validate PR number
    const prNum = parseInt(prNumber, 10);
    if (isNaN(prNum) || prNum <= 0) {
      console.error(chalk.red('Error: Invalid PR number. Please provide a valid number.'));
      console.log(chalk.dim('Usage: heimdall pr <number>'));
      return;
    }

    // Check GitHub authentication
    const isAuth = await checkGitHubAuth();
    if (!isAuth) {
      console.log(chalk.yellow('\n⚠️  Not authenticated with GitHub'));
      console.log(chalk.dim('Run: gh auth login\n'));
    }

    // Get current repo
    const repo = await getCurrentRepo();
    console.log(chalk.dim(`\n📦 Repository: ${repo}`));
    console.log(chalk.dim(`🔍 Fetching PR #${prNum}...\n`));

    // Fetch PR
    const pr = await fetchPR(prNum);

    // Show PR header
    const header = boxen(
      chalk.bold.cyan(`PR #${pr.number}: ${pr.title}\n`) +
      chalk.gray(`Author: ${pr.author}  |  State: ${pr.state}\n`) +
      chalk.gray(`${pr.baseRef} ← ${pr.headRef}\n`) +
      chalk.dim(pr.url),
      {
        padding: 1,
        borderColor: 'cyan',
        borderStyle: 'round',
      }
    );
    console.log(header);

    // Show PR description if available
    if (pr.body) {
      console.log(chalk.bold('\nPR Description:'));
      console.log(chalk.dim(pr.body.slice(0, 300) + (pr.body.length > 300 ? '...' : '')));
      console.log('');
    }

    // Analyze the PR
    const report = renderSummaryReport({
      diff: {
        diff: pr.diff,
        baseRef: pr.baseRef,
        headRef: pr.headRef,
      },
      title: 'PR Analysis',
    });
    console.log(report);

    // Enter interactive mode if requested
    if (options.interactive) {
      await startInteractiveSession({
        diff: pr.diff,
        analysis: report,
        baseRef: pr.baseRef,
        headRef: pr.headRef,
      });
    }
  } catch (error) {
    console.error(chalk.red('Error:'), error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
