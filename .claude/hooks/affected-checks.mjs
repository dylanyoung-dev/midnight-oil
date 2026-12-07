#!/usr/bin/env node
/**
 * Claude Code Stop hook: runs build, test and lint for files changed since
 * the base branch. UPDATE: replace the CHECKS array with your project's commands.
 *
 * Exit 2 keeps Claude working. Exit 0 lets it stop.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const input = (() => {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
})();

const cwd = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const PROTECTED = /^(main|uat|releases\/.+)$/;

function git(args) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

const branch = git(['branch', '--show-current']);
if (!branch || PROTECTED.test(branch)) process.exit(0);

const uncommitted = git(['status', '--porcelain']) !== '';
const ahead = Number(git(['rev-list', '--count', 'HEAD', '--not', '--remotes']) || 0) > 0;
if (!uncommitted && !ahead) process.exit(0);

/* UPDATE: replace with your project's check commands */
const CHECKS = [
  { name: 'build', command: 'npm run build' },
  { name: 'test', command: 'npm test' },
  { name: 'lint', command: 'npm run lint' },
];

const failures = [];
for (const { name, command } of CHECKS) {
  const result = spawnSync(command.split(' ')[0], command.split(' ').slice(1), {
    cwd,
    encoding: 'utf8',
    shell: process.platform === 'win32',
    timeout: 300_000,
  });
  if (result.status !== 0) {
    const output = `${result.stdout || ''}${result.stderr || ''}`.trim().split('\n').slice(-30).join('\n');
    failures.push(`── ${name} ──\n${output}`);
  }
}

if (failures.length === 0) process.exit(0);

process.stderr.write(
  ['Checks failed. Fix them before stopping.', '', ...failures].join('\n')
);
process.exit(2);
