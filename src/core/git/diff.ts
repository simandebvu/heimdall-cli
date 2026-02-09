import { simpleGit } from 'simple-git';

interface GetDiffOptions {
  baseRef?: string;
  headRef?: string;
}

interface DiffResult {
  diff: string;
  baseRef: string;
  headRef: string;
}

/**
 * Get git diff between two references.
 * Automatically detects the best base branch if not specified.
 */
export async function getDiff(options: GetDiffOptions = {}): Promise<DiffResult> {
  const git = simpleGit();

  // Verify we're in a git repository
  const isRepo = await git.checkIsRepo();
  if (!isRepo) {
    throw new Error('Not a git repository');
  }

  const headRef = options.headRef || 'HEAD';
  let baseRef = options.baseRef;

  // Auto-detect base branch if not provided
  if (!baseRef) {
    const branches = await git.branch(['-a']);

    if (branches.all.includes('remotes/origin/main')) {
      baseRef = 'origin/main';
    } else if (branches.all.includes('main')) {
      baseRef = 'main';
    } else if (branches.all.includes('remotes/origin/master')) {
      baseRef = 'origin/master';
    } else if (branches.all.includes('master')) {
      baseRef = 'master';
    } else {
      throw new Error('Cannot determine base branch. Please specify with --base');
    }
  }

  // Get unified diff
  let diff = await git.diff([baseRef, headRef]);
  let displayHeadRef = headRef;

  // If no committed diff, check for uncommitted changes
  if (!diff || diff.trim().length === 0) {
    // Check for staged changes
    const stagedDiff = await git.diff(['--cached']);

    // Check for unstaged changes
    const unstagedDiff = await git.diff();

    // Combine both
    diff = stagedDiff + '\n' + unstagedDiff;

    // If we found uncommitted changes, update the comparison description
    if (diff.trim().length > 0) {
      displayHeadRef = 'Working Directory (uncommitted)';
    }
  }

  return {
    diff,
    baseRef,
    headRef: displayHeadRef,
  };
}
