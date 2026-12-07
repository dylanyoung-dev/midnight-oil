# Project: agent pointers

<!-- UPDATE: your package manager, monorepo tool -->
npm only. Run every command from the repo root; secrets come through Doppler. Commands, conventions and architecture: [`CLAUDE.md`](CLAUDE.md).

## Always on

- **Branches** ([`.claude/rules/branch-guard.md`](.claude/rules/branch-guard.md)): never change `main`, `uat` or `releases/*` directly. Work on `<feature|bugfix|chore>/<ticket-id>` from the latest release branch; the plan is the ticket's Linear document "Plan", with a local working copy `.claude/plans/<TICKET-ID>.md` (gitignored, never committed); changes land by PR.
- **Never release to production.** No merges, deploys, publishes or deploy-workflow runs; a person does that.
- **No code comments.** Reasoning goes in the PR description or the ticket; a "why" that has to stay next to the code is `// WHY(TICKET-<number>): <reason>`.

## Skills (`.claude/skills/<name>/SKILL.md`), loaded when the task needs them

- [`build`](.claude/skills/build/SKILL.md) (`/build <ISSUE-ID>`): one Linear ticket from spec to a ready PR; `/build --spec <ISSUE-ID>` writes the spec (`--plan` adds an early plan).
- [`never-release-production`](.claude/skills/never-release-production/SKILL.md): the full release prohibition.

<!-- ADD: your project-specific skills here -->
