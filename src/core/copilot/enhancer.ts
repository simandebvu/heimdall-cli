import { runCopilot } from './runCopilot.js';
import { checkCopilotAvailability } from './config.js';
import chalk from 'chalk';

interface EnhancerInput {
  diff: string;
  baseRef: string;
  headRef: string;
}

interface EnhancedAnalysis {
  available: boolean;
  explanation?: string;
  securityInsights?: string;
  suggestions?: string[];
  error?: string;
}

/**
 * Enhance analysis with GitHub Copilot CLI insights.
 * Always labeled as "Heimdall+ (Copilot-enhanced)".
 */
export async function enhanceWithCopilot(input: EnhancerInput): Promise<EnhancedAnalysis> {
  // Check if Copilot is available
  const config = await checkCopilotAvailability();

  if (!config.available) {
    return {
      available: false,
      error: 'Copilot CLI not available',
    };
  }

  try {
    // Pass config to avoid multiple availability checks
    // Get Copilot explanation of changes
    const explanation = await getCopilotExplanation(input.diff, config);

    // Get security-focused analysis
    const securityInsights = await getCopilotSecurityAnalysis(input.diff, config);

    return {
      available: true,
      explanation,
      securityInsights,
    };
  } catch (error) {
    return {
      available: false,
      error: error instanceof Error ? error.message : 'Copilot enhancement failed',
    };
  }
}

/**
 * Get Copilot's explanation of what changed and why.
 */
async function getCopilotExplanation(
  diff: string,
  config: Awaited<ReturnType<typeof checkCopilotAvailability>>
): Promise<string> {
  const prompt = `Analyze this git diff and explain:
1. What changed at a high level
2. Why these changes were likely made
3. What the impact is

Be concise (3-5 bullets max).

Diff:
${diff.slice(0, 3000)}`; // Limit diff size

  try {
    // Build command based on detected installation and call Copilot
    let result;
    if (config.command === 'copilot') {
      // Standalone CLI (2026+ installation) - use stdin for prompts
      const command = 'copilot --silent --allow-all';
      result = await runCopilot(command, prompt);
    } else {
      // gh copilot (either wrapper or legacy extension) - uses pipe syntax
      const command = 'echo "$INPUT" | gh copilot explain';
      result = await runCopilot(command, prompt);
    }

    if (result.exitCode === 0 && result.stdout) {
      return result.stdout;
    }

    return 'Unable to generate explanation';
  } catch {
    return 'Unable to generate explanation';
  }
}

/**
 * Get Copilot's security-focused analysis.
 */
async function getCopilotSecurityAnalysis(
  diff: string,
  config: Awaited<ReturnType<typeof checkCopilotAvailability>>
): Promise<string> {
  const prompt = `Review this git diff from a security perspective:
1. Identify potential security risks
2. Flag sensitive data handling
3. Note authentication/authorization changes
4. Highlight input validation concerns

Be specific and concise (3-5 bullets max).

Diff:
${diff.slice(0, 3000)}`;

  try {
    // Build command based on detected installation and call Copilot
    let result;
    if (config.command === 'copilot') {
      // Standalone CLI (2026+ installation) - use stdin for prompts
      const command = 'copilot --silent --allow-all';
      result = await runCopilot(command, prompt);
    } else {
      // gh copilot (either wrapper or legacy extension) - uses pipe syntax
      const command = 'echo "$INPUT" | gh copilot explain';
      result = await runCopilot(command, prompt);
    }

    if (result.exitCode === 0 && result.stdout) {
      return result.stdout;
    }

    return 'Unable to generate security insights';
  } catch {
    return 'Unable to generate security insights';
  }
}

/**
 * Render Copilot-enhanced section with clear attribution.
 */
export function renderCopilotSection(analysis: EnhancedAnalysis): string {
  if (!analysis.available) {
    return '';
  }

  const sections: string[] = [];
  sections.push(chalk.bold.blue('\n━━━ HEIMDALL+ (Copilot-Enhanced) ━━━\n'));

  if (analysis.explanation) sections.push(chalk.white(analysis.explanation));
  if (analysis.securityInsights) sections.push('\n' + chalk.yellow(analysis.securityInsights));

  sections.push(chalk.dim('\n✨ Enhanced with GitHub Copilot CLI'));
  return sections.join('\n');
}
