import { execa } from 'execa';
import { simpleGit } from 'simple-git';
import chalk from 'chalk';
import boxen from 'boxen';
import { checkCopilotAvailability } from '../copilot/config.js';

interface CheckResult {
  name: string;
  passed: boolean;
  message: string;
  fixHint?: string;
}

/**
 * Check if git is installed and accessible.
 */
async function checkGit(): Promise<CheckResult> {
  try {
    await execa('git', ['--version']);
    return {
      name: 'Git',
      passed: true,
      message: 'Git is installed',
    };
  } catch {
    return {
      name: 'Git',
      passed: false,
      message: 'Git not found',
      fixHint: 'Install git: https://git-scm.com/downloads',
    };
  }
}

/**
 * Check if gh CLI is installed.
 */
async function checkGhCli(): Promise<CheckResult> {
  try {
    await execa('gh', ['--version']);
    return {
      name: 'GitHub CLI',
      passed: true,
      message: 'gh CLI is installed',
    };
  } catch {
    return {
      name: 'GitHub CLI',
      passed: false,
      message: 'gh CLI not found (optional but recommended)',
      fixHint: 'Install gh: https://cli.github.com/',
    };
  }
}

/**
 * Check if current directory is a git repository.
 */
async function checkGitRepo(): Promise<CheckResult> {
  try {
    const git = simpleGit();
    const isRepo = await git.checkIsRepo();
    return {
      name: 'Git Repository',
      passed: isRepo,
      message: isRepo ? 'Current directory is a git repository' : 'Not in a git repository',
      fixHint: isRepo ? undefined : 'Run "git init" or cd into a git repository',
    };
  } catch {
    return {
      name: 'Git Repository',
      passed: false,
      message: 'Cannot check git repository status',
    };
  }
}

/**
 * Check if GitHub Copilot CLI is available.
 */
async function checkCopilotCli(): Promise<CheckResult> {
  const config = await checkCopilotAvailability();

  if (config.available) {
    return {
      name: 'GitHub Copilot CLI',
      passed: true,
      message: `Copilot CLI is available (${config.command})`,
    };
  } else {
    return {
      name: 'GitHub Copilot CLI',
      passed: false,
      message: 'Copilot CLI not found (optional - for interactive mode)',
      fixHint: 'Install: npm install -g @github/copilot  OR  brew install copilot-cli',
    };
  }
}

/**
 * Run environment checks and return a formatted report.
 */
export async function runDoctor(): Promise<string> {
  const checks = await Promise.all([
    checkGit(),
    checkGhCli(),
    checkGitRepo(),
    checkCopilotCli(),
  ]);

  const lines = checks.map(check => {
    const icon = check.passed ? chalk.green('✅') : chalk.red('❌');
    const msg = `${icon} ${check.name}: ${check.message}`;
    return check.fixHint ? `${msg}\n   ${chalk.dim(check.fixHint)}` : msg;
  });

  const content = lines.join('\n\n');
  return boxen(content, { padding: 1, borderColor: 'yellow', title: 'Environment Check', titleAlignment: 'center' });
}
