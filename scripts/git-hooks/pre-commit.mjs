#!/usr/bin/env node
/**
 * Git pre-commit hook: rejects commits that add env files or lines matching
 * a secret pattern.
 */

import { execFileSync } from 'node:child_process';
import { SECRETS_HELP, isEnvFile, secretIn } from '../../.claude/hooks/lib/secret-patterns.mjs';

const git = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const problems = [];

const added = git(['diff', '--cached', '--name-only', '--diff-filter=ACR']).split('\n').filter(Boolean);
for (const file of added.filter(isEnvFile)) {
  problems.push(`${file}: env files never go in the repo`);
}

let file = null;
let lineNumber = 0;
for (const line of git(['diff', '--cached', '--unified=0', '--no-color', '--diff-filter=ACMR']).split('\n')) {
  if (line.startsWith('+++ ')) {
    file = line.startsWith('+++ b/') ? line.slice(6) : null;
    continue;
  }
  const hunk = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(line);
  if (hunk) {
    lineNumber = Number(hunk[1]);
    continue;
  }
  if (!file || !line.startsWith('+')) continue;

  const hit = secretIn(line.slice(1));
  if (hit) problems.push(`${file}:${lineNumber}: ${hit.name}`);
  lineNumber += 1;
}

if (problems.length === 0) process.exit(0);

console.error(`\n✖ Commit rejected: it looks like it adds a secret.\n\n${problems.map((p) => `  - ${p}`).join('\n')}\n\n  ${SECRETS_HELP}\n`);
process.exit(1);
