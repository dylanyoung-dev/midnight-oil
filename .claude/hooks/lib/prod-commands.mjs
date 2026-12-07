/**
 * Shell commands that release to production. Agents never release.
 * UPDATE: add your project's deploy commands to the RULES array.
 */

const RULES = [
  { name: 'merging a pull request', test: (s) => /\bgh\s+pr\s+merge\b/.test(s) },
  { name: 'Vercel production deploy', test: (s) => /\bvercel\b.*(--prod\b|\bpromote\b)/.test(s) },
  {
    name: 'pushing to main',
    test: (s) => /\bgit\b.*\bpush\b/.test(s) && /(\s|:|refs\/heads\/)main(\s|$)/.test(`${s} `),
  },
  {
    name: 'npm publish outside a dev channel',
    test: (s) => /\bnpm\s+publish\b/.test(s) && !/--dry-run\b/.test(s),
  },
  /* UPDATE: add your project-specific deploy commands here */
];

export function productionCommand(command) {
  const all = String(command ?? '');
  for (const segment of all.split(/&&|\|\||[;|\n]/)) {
    const rule = RULES.find(({ test }) => test(segment, all));
    if (rule) return { rule: rule.name, segment: segment.trim() };
  }
  return null;
}

export const PROD_ROUTE =
  'Production releases are human-only and have no override. Stop and tell the user what is ready instead.';
