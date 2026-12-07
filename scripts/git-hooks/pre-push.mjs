#!/usr/bin/env node
/**
 * Git pre-push hook: rejects pushes to protected branches and enforces
 * work branch naming. Install with simple-git-hooks or manually.
 */

import { readFileSync } from 'node:fs';
import { BRANCH_NAME_HELP, isProtectedBranch, isWorkBranch } from '../../.claude/hooks/lib/branch-rules.mjs';

if (process.env.GITHUB_ACTIONS === 'true') process.exit(0);

const DELETED = /^0+$/;

const refs = readFileSync(0, 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((line) => {
    const [, localSha, remoteRef] = line.split(' ');
    return { localSha, branch: remoteRef?.startsWith('refs/heads/') ? remoteRef.slice('refs/heads/'.length) : null };
  })
  .filter((ref) => ref.branch);

const toProtected = refs.filter((ref) => isProtectedBranch(ref.branch)).map((ref) => ref.branch);
if (toProtected.length > 0) {
  console.error(`\n✖ Push rejected: ${toProtected.join(', ')} can only change through a pull request.\n`);
  process.exit(1);
}

const misnamed = refs
  .filter((ref) => !DELETED.test(ref.localSha) && !isWorkBranch(ref.branch))
  .map((ref) => ref.branch);
if (misnamed.length > 0) {
  console.error(`\n✖ Push rejected: ${misnamed.join(', ')} isn't a work branch name.\n\n${BRANCH_NAME_HELP}\n`);
  process.exit(1);
}

process.exit(0);
