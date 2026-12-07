/**
 * Branch rules shared by the Claude Code hooks and the git hooks.
 * Work happens on <type>/<name> branches; main, uat and releases/* only change by PR.
 */

export const PROTECTED_BRANCH = /^(main|uat|releases\/.+)$/;

export const WORK_TYPES = ['feature', 'bugfix', 'chore'];

export const WORK_BRANCH = /^(feature|bugfix|chore)\/([a-z][a-z0-9-]{0,19})$/;

const TICKET_NAME = /^([a-z]+)-(\d+)$/;

export const isProtectedBranch = (branch) => PROTECTED_BRANCH.test(branch ?? '');

export const isWorkBranch = (branch) => WORK_BRANCH.test(branch ?? '');

export function branchType(branch) {
  return WORK_BRANCH.exec(branch ?? '')?.[1] ?? null;
}

export function ticketIdFor(branch) {
  const name = WORK_BRANCH.exec(branch ?? '')?.[2];
  const ticket = name ? TICKET_NAME.exec(name) : null;
  return ticket ? `${ticket[1].toUpperCase()}-${ticket[2]}` : null;
}

export function planKeyFor(branch) {
  const name = WORK_BRANCH.exec(branch ?? '')?.[2];
  return name ? (ticketIdFor(branch) ?? name) : null;
}

export const BRANCH_NAME_HELP = [
  'Branches are <type>/<name>, created from the latest releases/* or main branch.',
  'The name is a ticket id (preferred) or a short slug: lowercase letters, digits and dashes,',
  'starting with a letter, at most 20 characters.',
  '  feature/  new behaviour   (e.g. feature/ign-123)',
  '  bugfix/   a defect        (e.g. bugfix/ign-215)',
  '  chore/    no behaviour change: deps, config, CI, docs (e.g. chore/update-deps)',
  'Rename with: git branch -m <new-name>',
].join('\n');
