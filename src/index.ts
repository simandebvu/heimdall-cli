#!/usr/bin/env node

import { Command } from 'commander';
import { analyzeCommand } from './commands/analyze.js';
import { explainCommand } from './commands/explain.js';
import { risksCommand } from './commands/risks.js';
import { summaryCommand } from './commands/summary.js';
import { doctorCommand } from './commands/doctor.js';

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
  .action(analyzeCommand);

program
  .command('explain')
  .description('Human-readable explanation of what changed and why')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .action(explainCommand);

program
  .command('risks')
  .description('Security and risk-focused analysis')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .action(risksCommand);

program
  .command('summary')
  .description('Quick 4-section summary: What Changed, Why, Review Points, Risks')
  .option('-b, --base <ref>', 'Base git reference (default: origin/main)')
  .option('-h, --head <ref>', 'Head git reference (default: HEAD)')
  .action(summaryCommand);

program
  .command('doctor')
  .description('Check environment and dependencies (git, gh CLI)')
  .action(doctorCommand);

program.parse();
