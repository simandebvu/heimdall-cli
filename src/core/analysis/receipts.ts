import chalk from 'chalk';

interface Receipt {
  type: 'keyword' | 'pattern' | 'file-path';
  matched: string;
  file?: string;
  context?: string;
}

interface ReceiptsInput {
  diff: string;
  changedFiles: string[];
}

/**
 * Generate risk receipts showing WHY Heimdall flagged something.
 * Transparency = credibility.
 */
export function generateRiskReceipts(input: ReceiptsInput): Receipt[] {
  const { diff, changedFiles } = input;
  const receipts: Receipt[] = [];

  // Track what we've already added to avoid duplicates
  const seen = new Set<string>();

  // Critical keyword matches
  const criticalKeywords = [
    'password',
    'secret',
    'token',
    'api_key',
    'apikey',
    'private_key',
    'privatekey',
  ];

  criticalKeywords.forEach(keyword => {
    const pattern = new RegExp(keyword, 'gi');
    const matches = diff.match(pattern);
    if (matches && matches.length > 0) {
      const key = `keyword:${keyword}`;
      if (!seen.has(key)) {
        receipts.push({
          type: 'keyword',
          matched: keyword,
          context: `${matches.length} occurrence(s) in diff`,
        });
        seen.add(key);
      }
    }
  });

  // File path patterns
  changedFiles.forEach(file => {
    const fileLower = file.toLowerCase();

    if (fileLower.includes('auth') || fileLower.includes('session')) {
      receipts.push({
        type: 'file-path',
        matched: 'authentication/session path',
        file,
      });
    } else if (fileLower.includes('db') || fileLower.includes('database') || fileLower.includes('migration')) {
      receipts.push({
        type: 'file-path',
        matched: 'database path',
        file,
      });
    } else if (fileLower.match(/\.(sql|sh|bash)$/)) {
      receipts.push({
        type: 'file-path',
        matched: 'executable/query file',
        file,
      });
    }
  });

  // Pattern detections
  if (diff.toLowerCase().match(/create table|alter table|drop table/gi)) {
    receipts.push({
      type: 'pattern',
      matched: 'Database schema change detected',
    });
  }

  return receipts;
}

/**
 * Render receipts as formatted output.
 */
export function renderReceipts(receipts: Receipt[]): string {
  if (receipts.length === 0) {
    return chalk.dim('No high-risk patterns detected');
  }

  const lines = [chalk.bold.magenta('RISK RECEIPTS')];

  receipts.forEach(receipt => {
    let line = `• `;

    if (receipt.type === 'keyword') {
      line += `Matched keyword: ${chalk.cyan(`"${receipt.matched}"`)}`;
      if (receipt.context) {
        line += chalk.dim(` (${receipt.context})`);
      }
    } else if (receipt.type === 'file-path') {
      line += `File pattern: ${chalk.cyan(receipt.matched)}`;
      if (receipt.file) {
        line += chalk.dim(` → ${receipt.file}`);
      }
    } else if (receipt.type === 'pattern') {
      line += `Pattern: ${chalk.cyan(receipt.matched)}`;
    }

    lines.push(line);
  });

  return lines.join('\n');
}
