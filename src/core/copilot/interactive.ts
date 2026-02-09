import * as readline from 'readline';
import chalk from 'chalk';
import { runCopilot } from './runCopilot.js';
import { checkCopilotAvailability } from './config.js';

interface InteractiveContext {
  diff: string;
  analysis: string;
  baseRef: string;
  headRef: string;
}

/**
 * Start an interactive Q&A session powered by Copilot CLI.
 * Users can ask questions about the code changes and get AI-powered answers.
 */
export async function startInteractiveSession(context: InteractiveContext): Promise<void> {
  // Check if Copilot is available
  const config = await checkCopilotAvailability();

  if (!config.available) {
    console.log(chalk.red('\n❌ Interactive mode requires GitHub Copilot CLI'));
    console.log(chalk.dim('Install with: gh extension install github/gh-copilot'));
    return;
  }

  console.log(chalk.bold.blue('\n━━━ INTERACTIVE MODE (Powered by Copilot CLI) ━━━\n'));
  console.log(chalk.white('Ask questions about the changes. Type "exit" or "quit" to leave.\n'));
  console.log(chalk.dim('Examples:'));
  console.log(chalk.dim('  - What security concerns should I watch for?'));
  console.log(chalk.dim('  - Explain the changes in auth/session.ts'));
  console.log(chalk.dim('  - What tests should I add for this?'));
  console.log(chalk.dim('  - How can I fix the SQL injection risk?\n'));

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: chalk.cyan('You: '),
  });

  rl.prompt();

  rl.on('line', async (input: string) => {
    const question = input.trim();

    if (!question) {
      rl.prompt();
      return;
    }

    if (question.toLowerCase() === 'exit' || question.toLowerCase() === 'quit') {
      console.log(chalk.dim('\n👋 Exiting interactive mode...\n'));
      rl.close();
      return;
    }

    // Special commands
    if (question.toLowerCase() === 'help') {
      showHelp();
      rl.prompt();
      return;
    }

    if (question.toLowerCase() === 'context') {
      showContext(context);
      rl.prompt();
      return;
    }

    // Ask Copilot CLI
    console.log(chalk.dim('\n🤔 Thinking...\n'));

    try {
      const answer = await askCopilot(question, context);
      console.log(chalk.green('Copilot: ') + chalk.white(answer) + '\n');
    } catch (error) {
      console.log(chalk.red('Error: ') + (error instanceof Error ? error.message : 'Failed to get response') + '\n');
    }

    rl.prompt();
  });

  rl.on('close', () => {
    process.exit(0);
  });
}

/**
 * Ask Copilot CLI a question with the diff context.
 */
async function askCopilot(question: string, context: InteractiveContext): Promise<string> {
  const prompt = `Context: You are helping review a code change.

Changes being reviewed (${context.baseRef}..${context.headRef}):
${context.diff.slice(0, 4000)}

Previous analysis:
${context.analysis.slice(0, 1000)}

User question: ${question}

Provide a clear, concise answer focused on security and code quality. Be specific and actionable.`;

  // Use 'gh copilot explain' for interactive Q&A
  const result = await runCopilot('echo "$INPUT" | gh copilot explain', prompt);

  if (result.exitCode === 0 && result.stdout) {
    return result.stdout.trim();
  }

  throw new Error('Unable to get response from Copilot CLI');
}

function showHelp(): void {
  console.log(chalk.bold('\nInteractive Mode Commands:'));
  console.log(chalk.dim('  help    - Show this help message'));
  console.log(chalk.dim('  context - Show the analysis context'));
  console.log(chalk.dim('  exit    - Exit interactive mode'));
  console.log(chalk.dim('  quit    - Exit interactive mode\n'));
}

function showContext(context: InteractiveContext): void {
  console.log(chalk.bold('\nContext:'));
  console.log(chalk.dim(`  Comparing: ${context.baseRef}..${context.headRef}`));
  console.log(chalk.dim(`  Diff size: ${context.diff.length} characters`));
  console.log(chalk.dim(`  Analysis: ${context.analysis.slice(0, 200)}...\n`));
}
