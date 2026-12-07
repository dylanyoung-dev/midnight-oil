# Project Name

<!-- UPDATE: your package manager, monorepo tool, and root-run rule -->
npm only. Run every command from the repo root. Commands that need secrets go through Doppler (`doppler run -- <cmd>`, or the root `npm run` scripts that already wrap it). Never paste env values or rely on `.env.local`.

## Commands

<!-- UPDATE: replace with your project's actual commands -->

| What             | Command                  | Healthy output             |
| ---------------- | ------------------------ | -------------------------- |
| Build            | `npm run build`          | exit 0, no errors          |
| Test             | `npm test`               | all tests pass             |
| Typecheck + lint | `npm run typecheck lint` | exit 0, no errors          |

## Conventions

- **Branches:** `<type>/<name>`, where type is `feature/`, `bugfix/` or `chore/`. The name is a ticket id when there is one (e.g. `bugfix/ign-215`), otherwise a short lowercase slug of at most 20 characters. Off the latest `releases/*` or `main`.
- **Linear writes:** creating tickets, commenting, linking related tickets and moving the current ticket's status need no approval. A cancel or delete is stated first, with the reason, and waits for the user's go-ahead.
- **Node:** 24 everywhere.
- **PR descriptions and status updates:** plain language. Lead with what changed and what the user needs to do, in a few sentences. No internal tool names, hook file names or exit codes.
- **Code:**
  - imports at the top
  - named types over inline shapes
  - write no code comments: reasoning goes in the PR description or the ticket; a "why" that has to stay next to the code is `// WHY(TICKET-<number>): <reason>`
  - files under about 200 lines

## Architecture

<!-- UPDATE: describe your project's architecture here -->

## Things Claude gets wrong

- **Branch:** editing without checking `git branch --show-current`, including landing on a protected branch after the user switched.
- **Fixing bugs found while testing.** Log them in Linear as known defects instead.
- **Inventing scope:** extra steps, options or A/B questions the user didn't ask for. Do the smallest thing asked.
- **Background work:** not saying what is running, why, and what cleans it up.
- **Unclear reports:** not ending with what's done and what's left, phase by phase.
- **Hooks:** working around a hook instead of fixing the cause or asking.

## Model use

Tokens are the budget.

- **Opus:** high-level planning only, in the main session.
- **Sonnet:** subagents that write code or review.
- **Haiku:** subagents that only search or run commands.
- Always pass `model` when starting a subagent, and don't fork (forks inherit Opus).
- **Review is run by a human, never automatically.**

## Verifying your work

1. Before reporting any task done, run **build, test and lint** for what changed (Commands above), and paste only the summary lines, plus the failing lines when something fails.
2. If a test fails, fix the code, not the test. Never skip, weaken or delete a failing test.

When a mistake is made twice, the correction goes in this file.

Policy lives in skills (`.claude/skills/`), loaded when a task needs them; [`AGENTS.md`](AGENTS.md) lists them, one line each.
