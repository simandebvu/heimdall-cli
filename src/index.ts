#!/usr/bin/env node

import { Command } from 'commander';
import { analyzeCommand } from './commands/analyze.js';
import { explainCommand } from './commands/explain.js';
import { risksCommand } from './commands/risks.js';
import { summaryCommand } from './commands/summary.js';
import { doctorCommand } from './commands/doctor.js';
import { describeCommand } from './commands/describe.js';
import { wowCommand } from './commands/wow.js';
import { reviewCommand } from './commands/review.js';
import { prCommand } from './commands/pr.js';

const program = new Command();

program
  .name('heimdall')
  .description('Terminal-native PR translator and risk sentinel')
  .version('0.1.0');

program
  .command('analyze')
  .description('Deep analysis of changes with comprehensive risk assessment')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .option('--ai', 'Enhance with GitHub Copilot CLI (Heimdall+)')
  .action(analyzeCommand);

program
  .command('explain')
  .description('Human-readable explanation of what changed and why')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .option('-a, --audience <type>', 'Tailor explanation for audience: junior, security, or pm')
  .option('--ai', 'Enhance with GitHub Copilot CLI (Heimdall+)')
  .action(explainCommand);

program
  .command('risks')
  .description('Security and risk-focused analysis')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .option('--ai', 'Enhance with GitHub Copilot CLI (Heimdall+)')
  .option('--fix', 'Generate AI-powered fix suggestions for risks')
  .action(risksCommand);

program
  .command('summary')
  .description('Quick 4-section summary: What Changed, Why, Review Points, Risks')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .option('--ai', 'Enhance with GitHub Copilot CLI (Heimdall+)')
  .action(summaryCommand);

program
  .command('describe')
  .description('Generate GitHub-ready PR description (copy-paste friendly)')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .option('--ai', 'Generate with Copilot CLI (AI-powered)')
  .option('--write', 'Save to PR_DESCRIPTION.md file')
  .action(describeCommand);

program
  .command('wow')
  .description('Ultra-compact screenshot mode (Twitter-ready)')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .action(wowCommand);

program
  .command('review')
  .description('Interactive code review powered by Copilot CLI')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .option('-i, --interactive', 'Start interactive Q&A session with Copilot')
  .action(reviewCommand);

program
  .command('pr <number>')
  .description('Analyze a GitHub PR by number')
  .option('-i, --interactive', 'Start interactive Q&A session after analysis')
  .action(prCommand);

program
  .command('doctor')
  .description('Check environment and dependencies (git, gh CLI)')
  .action(doctorCommand);

program.parse();
