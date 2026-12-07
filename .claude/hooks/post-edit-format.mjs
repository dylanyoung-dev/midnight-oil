#!/usr/bin/env node
/**
 * Claude Code PostToolUse hook (Edit, Write, MultiEdit): formats the changed
 * file with Prettier. Update the LINTED regex and linter command for your project.
 */

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { readInput, repoRoot } from './lib/hook-io.mjs';

const TIMEOUT_MS = 25_000;

const input = readInput();
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);
const root = repoRoot(input, filePath);

const repoPath = path.relative(root, path.resolve(input.cwd || root, filePath)).split(path.sep).join('/');
const absolute = repoPath ? path.join(root, repoPath) : null;
if (!absolute || !existsSync(absolute)) process.exit(0);

const resolveFrom = (dir, id) => {
  try {
    return createRequire(path.join(dir, 'package.json')).resolve(id);
  } catch {
    return null;
  }
};

const run = (args, cwd) =>
  spawnSync(process.execPath, args, { cwd, encoding: 'utf8', timeout: TIMEOUT_MS, windowsHide: true });

const problems = [];

const prettier = resolveFrom(root, 'prettier/bin/prettier.cjs');
if (prettier) {
  const ignorePaths = ['.prettierignore']
    .filter((file) => existsSync(path.join(root, file)))
    .flatMap((file) => ['--ignore-path', file]);
  const result = run([prettier, '--write', '--ignore-unknown', '--log-level', 'warn', ...ignorePaths, '--', repoPath], root);
  if (result.status !== 0) problems.push(`Prettier:\n${(result.stderr || result.stdout || '').trim()}`);
}

if (problems.length === 0) process.exit(0);

process.stderr.write(`${repoPath} has problems after this edit:\n\n${problems.join('\n\n')}\n`);
process.exit(2);
