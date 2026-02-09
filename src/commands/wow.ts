import { getDiff } from '../core/git/diff.js';
import { renderWowMode } from '../core/render/wow.js';

interface WowOptions {
  base?: string;
  head?: string;
}

/**
 * Ultra-compact "Twitter screenshot mode".
 */
export async function wowCommand(options: WowOptions): Promise<void> {
  try {
    const diff = await getDiff({ baseRef: options.base, headRef: options.head });

    const changedFiles: string[] = [];
    const lines = diff.diff.split('\n');
    for (const line of lines) {
      if (line.startsWith('diff --git')) {
        const match = line.match(/b\/(.+)$/);
        if (match) changedFiles.push(match[1]);
      }
    }

    console.log(renderWowMode({ diff, changedFiles }));
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
  }
}
