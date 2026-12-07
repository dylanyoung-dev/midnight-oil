#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook (Bash, PowerShell): blocks every shell command
 * that releases to production. There is no override.
 */

import { block, readInput } from './lib/hook-io.mjs';
import { PROD_ROUTE, productionCommand } from './lib/prod-commands.mjs';

const input = readInput();
const hit = productionCommand(input.tool_input?.command);
if (hit) block(`\`${hit.segment}\` is ${hit.rule}. ${PROD_ROUTE}`);

process.exit(0);
