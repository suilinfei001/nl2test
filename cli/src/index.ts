#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { registerTaskCommands } from './commands/task';

const program = new Command();

program
  .name('taskflow')
  .description('TaskFlow CLI - Harness Engineering 示例工具')
  .version('1.0.0');

registerTaskCommands(program);

program.parse(process.argv);
