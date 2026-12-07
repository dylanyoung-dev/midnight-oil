#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook (Bash, PowerShell): blocks git commit and push
 * on protected branches (main, uat, releases/*) and enforces work branch naming.
 */

import { BRANCH_NAME_HELP, isProtectedBranch, isWorkBranch } from './lib/branch-rules.mjs';
import { block, currentBranch, inThisRepo, readInput } from './lib/hook-io.mjs';

const GIT_SUBCOMMAND = /(?:^|[\s;&|(`])git(?:\s+-[Cc]\s+\S+|\s+--[\w-]+(?:=\S+)?)*\s+(commit|push)\b/g;

const input = readInput();
const cwd = input.cwd || process.cwd();
const rawCommand = String(input.tool_input?.command ?? '');
const command = rawCommand.replace(/'[^']*'|"(?:\\.|[^"\\])*"/g, "''");
const segments = command.split(/&&|\|\||[;|\n]/);
const subcommands = [...command.matchAll(GIT_SUBCOMMAND)].map((match) => match[1]);

if (subcommands.length === 0) process.exit(0);

const skipsHooks = segments.find(
  (segment) =>
    /\bgit\b.*\b(push|commit)\b.*\s--no-verify\b/.test(segment) ||
    /\bgit\b.*\bcommit\b.*\s-[a-zA-Z]*n[a-zA-Z]*\b/.test(segment)
);
if (skipsHooks) {
  block('`--no-verify` skips the git hooks. Fix what the hook reports instead, or ask the user.');
}

const branch = currentBranch(cwd);

if (isProtectedBranch(branch)) {
  block(
    `\`git ${subcommands[0]}\` on ${branch}. Protected branches only change through a PR.\n` +
      `Ask the user to switch to a work branch.\n${BRANCH_NAME_HELP}`
  );
}

if (branch && !isWorkBranch(branch)) {
  block(`\`git ${subcommands[0]}\` on "${branch}", which isn't a work branch name.\n${BRANCH_NAME_HELP}`);
}

process.exit(0);
