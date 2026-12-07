/**
 * Secret patterns shared by secrets-guard.mjs (Edit/Write) and
 * scripts/git-hooks/pre-commit.mjs (every commit). A line containing the
 * annotation `secrets-guard: fixture` is exempt.
 */

import path from 'node:path';

export const FIXTURE_ANNOTATION = 'secrets-guard: fixture';

export const SECRET_PATTERNS = [
  { name: 'AWS access key', pattern: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { name: 'private key', pattern: /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/ },
  { name: 'Anthropic API key', pattern: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { name: 'OpenAI API key', pattern: /\bsk-(?:proj-)?[A-Za-z0-9]{32,}/ },
  { name: 'Stripe or Clerk secret key', pattern: /\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}/ },
  { name: 'GitHub token', pattern: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})/ },
  { name: 'Slack token', pattern: /\bxox[abposr]-[A-Za-z0-9-]{10,}/ },
  { name: 'Doppler token', pattern: /\bdp\.(?:st|sa|ct|pt|scim|audit)\.[A-Za-z0-9_.-]{20,}/ },
  { name: 'database URL with a password', pattern: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s:@/'"]+:[^\s@/'"]{6,}@/ },
  {
    name: 'secret assigned in code',
    pattern: /\b(?:api[_-]?key|secret|token|password|passwd|client[_-]?secret|private[_-]?key)\b["']?\s*[:=]\s*["'][^"'\s]{16,}["']/i,
  },
];

export function secretIn(line) {
  if (line.includes(FIXTURE_ANNOTATION)) return null;
  return SECRET_PATTERNS.find(({ pattern }) => pattern.test(line)) ?? null;
}

export function findSecrets(text) {
  return text.split(/\r?\n/).flatMap((line, index) => {
    const hit = secretIn(line);
    return hit ? [{ line: index + 1, name: hit.name }] : [];
  });
}

export function isEnvFile(repoPath) {
  const name = path.posix.basename(repoPath);
  return /^\.env(\..+)?$/.test(name) && !name.endsWith('.example');
}

export const SECRETS_HELP =
  'Secrets live in environment variable management (Doppler, GitHub/Vercel secrets), never in the repo. ' +
  'If this is a fake value in a test, add the comment ' +
  `\`${FIXTURE_ANNOTATION}\` on the same line; the pattern itself is never loosened.`;
