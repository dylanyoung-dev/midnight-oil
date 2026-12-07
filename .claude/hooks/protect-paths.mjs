#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook (Edit, Write, MultiEdit, NotebookEdit): guards
 * the protected paths in .claude/protected-paths.json.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { block, currentBranch, readInput, repoRoot, warn } from './lib/hook-io.mjs';
import { planKeyFor } from './lib/branch-rules.mjs';

const input = readInput();
const tool = input.tool_input ?? {};
const filePath = tool.file_path ?? tool.notebook_path;
if (!filePath) process.exit(0);
const root = repoRoot(input, filePath);

const repoPath = path.relative(root, path.resolve(input.cwd || root, filePath)).split(path.sep).join('/');
if (!repoPath || repoPath.startsWith('..')) process.exit(0);

const branch = currentBranch(root);
const planKey = planKeyFor(branch);

// Allow writing the branch's own plan or spec
if (planKey && (repoPath === `.claude/plans/${planKey}.md` || repoPath.startsWith('.claude/plans/'))) {
  process.exit(0);
}

// Load protected paths
let list;
try {
  list = JSON.parse(readFileSync(path.join(root, '.claude/protected-paths.json'), 'utf8'));
} catch {
  process.exit(0);
}

const { minimatch } = await import('minimatch');

function matchesArea(areas, file) {
  for (const area of areas || []) {
    for (const pattern of area.paths || []) {
      if (minimatch(file, pattern, { dot: true })) return area;
    }
  }
  return null;
}

const area = matchesArea(list.areas, repoPath);
if (!area) process.exit(0);

// Check if the plan allows this area
const planPath = planKey ? path.join(root, '.claude/plans', `${planKey}.md`) : null;
let planText = '';
if (planPath && existsSync(planPath)) {
  planText = readFileSync(planPath, 'utf8');
}

if (planText.includes(area.id)) process.exit(0);

warn(
  `${repoPath} is in the protected area "${area.id}" (${area.reason}). ` +
  `List \`${area.id}\` under "## Protected paths needed" in the plan to allow it.`
);
