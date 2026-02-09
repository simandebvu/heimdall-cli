import { execa } from 'execa';

interface PRInfo {
  number: number;
  title: string;
  author: string;
  state: string;
  url: string;
  body: string;
  baseRef: string;
  headRef: string;
  diff: string;
}

/**
 * Fetch GitHub PR information using gh CLI.
 */
export async function fetchPR(prNumber: number): Promise<PRInfo> {
  // Check if gh CLI is available
  try {
    await execa('gh', ['--version']);
  } catch {
    throw new Error('GitHub CLI (gh) not found. Install from: https://cli.github.com/');
  }

  // Fetch PR details
  let prData: any;
  try {
    const result = await execa('gh', [
      'pr',
      'view',
      String(prNumber),
      '--json',
      'number,title,author,state,url,body,baseRefName,headRefName',
    ]);
    prData = JSON.parse(result.stdout);
  } catch (error) {
    throw new Error(`Failed to fetch PR #${prNumber}. Make sure you're in a GitHub repository and the PR exists.`);
  }

  // Fetch PR diff
  let diff: string;
  try {
    const result = await execa('gh', ['pr', 'diff', String(prNumber)]);
    diff = result.stdout;
  } catch (error) {
    throw new Error(`Failed to fetch diff for PR #${prNumber}`);
  }

  return {
    number: prData.number,
    title: prData.title,
    author: prData.author.login,
    state: prData.state,
    url: prData.url,
    body: prData.body || '',
    baseRef: prData.baseRefName,
    headRef: prData.headRefName,
    diff,
  };
}

/**
 * Check if user is authenticated with GitHub.
 */
export async function checkGitHubAuth(): Promise<boolean> {
  try {
    const result = await execa('gh', ['auth', 'status'], { reject: false });
    return result.exitCode === 0;
  } catch {
    return false;
  }
}

/**
 * Post a review comment to a GitHub PR.
 */
export async function postPRComment(prNumber: number, comment: string): Promise<void> {
  try {
    await execa('gh', ['pr', 'comment', String(prNumber), '--body', comment]);
  } catch (error) {
    throw new Error(`Failed to post comment to PR #${prNumber}`);
  }
}

/**
 * Get the current repository name.
 */
export async function getCurrentRepo(): Promise<string> {
  try {
    const result = await execa('gh', ['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']);
    return result.stdout.trim();
  } catch {
    throw new Error('Not in a GitHub repository or gh CLI not configured');
  }
}
