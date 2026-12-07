#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook (Edit, Write, MultiEdit, NotebookEdit): blocks
 * writing .env files and any written line that matches a secret pattern.
 */

import { block, readInput, repoRoot, writtenText } from './lib/hook-io.mjs';
import { SECRETS_HELP, findSecrets, isEnvFile } from './lib/secret-patterns.mjs';
import path from 'node:path';

const input = readInput();
const tool = input.tool_input ?? {};
const filePath = tool.file_path ?? tool.notebook_path;
if (!filePath) process.exit(0);
const root = repoRoot(input, filePath);

const repoPath = path.relative(root, path.resolve(input.cwd || root, filePath)).split(path.sep).join('/');

if (isEnvFile(repoPath)) {
  block(`${repoPath} is an env file. ${SECRETS_HELP}`);
}

const hits = findSecrets(writtenText(tool));
if (hits.length > 0) {
  const found = hits.map((hit) => `line ${hit.line}: ${hit.name}`).join('; ');
  block(`${repoPath} would get what looks like a secret (${found}). ${SECRETS_HELP}`);
}

process.exit(0);
