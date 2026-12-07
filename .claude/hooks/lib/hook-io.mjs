/** Input and output helpers shared by the Claude Code hooks. */

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';

export function readInput() {
  try {
    return JSON.parse(readFileSync(0, 'utf8') || '{}');
  } catch {
    return {};
  }
}

export function git(args, cwd) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

const sameFolder = (a, b) => {
  const real = (folder) => {
    try {
      return realpathSync.native(folder);
    } catch {
      return path.resolve(folder);
    }
  };
  const [left, right] = [real(a), real(b)];
  return process.platform === 'win32' ? left.toLowerCase() === right.toLowerCase() : left === right;
};

const nearestExistingFolder = (file) => {
  let folder = path.dirname(file);
  while (!existsSync(folder) && path.dirname(folder) !== folder) folder = path.dirname(folder);
  return folder;
};

function folderSpelledLike(folder, top) {
  let current = path.resolve(folder);
  while (!sameFolder(current, top) && path.dirname(current) !== current) current = path.dirname(current);
  return sameFolder(current, top) ? current : top;
}

function checkoutAt(folder) {
  const [top, common] = git(['rev-parse', '--show-toplevel', '--git-common-dir'], folder).split('\n');
  return top && common ? { top: top.trim(), common: path.resolve(folder, common.trim()) } : null;
}

export function repoRoot(input, filePath) {
  const fallback = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const startFolder = filePath
    ? nearestExistingFolder(path.resolve(input.cwd || fallback, filePath))
    : input.cwd || fallback;

  const found = checkoutAt(startFolder);
  const project = checkoutAt(fallback);
  if (!found || !project || !sameFolder(found.common, project.common)) return fallback;
  return folderSpelledLike(startFolder, found.top);
}

export function inThisRepo(folder) {
  const found = checkoutAt(folder);
  const project = checkoutAt(process.env.CLAUDE_PROJECT_DIR || process.cwd());
  return Boolean(found && project && sameFolder(found.common, project.common));
}

export const currentBranch = (root) => git(['branch', '--show-current'], root).trim();

export function block(message) {
  process.stderr.write(`Blocked: ${message}\n`);
  process.exit(2);
}

export function blockAfterFetch(message) {
  process.stderr.write(`Blocked: ${message}\n`);
  process.exitCode = 2;
}

export function warn(message) {
  process.stdout.write(
    `${JSON.stringify({
      systemMessage: message,
      hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: message },
    })}\n`
  );
  process.exitCode = 0;
}

export function textBefore(root, repoPath) {
  const absolute = path.resolve(root, repoPath);
  return existsSync(absolute) ? readFileSync(absolute, 'utf8') : '';
}

export function textAfter(toolInput, before) {
  if (typeof toolInput.content === 'string') return toolInput.content;
  const edits = Array.isArray(toolInput.edits) ? toolInput.edits : [toolInput];
  return edits.reduce((text, edit) => {
    if (typeof edit.old_string !== 'string' || typeof edit.new_string !== 'string') return text;
    return edit.replace_all
      ? text.split(edit.old_string).join(edit.new_string)
      : text.replace(edit.old_string, edit.new_string);
  }, before);
}

export function writtenText(toolInput) {
  if (typeof toolInput.content === 'string') return toolInput.content;
  if (typeof toolInput.new_source === 'string') return toolInput.new_source;
  const edits = Array.isArray(toolInput.edits) ? toolInput.edits : [toolInput];
  return edits.map((edit) => (typeof edit.new_string === 'string' ? edit.new_string : '')).join('\n');
}
