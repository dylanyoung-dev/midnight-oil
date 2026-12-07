# Midnight Oil

A reusable software factory template for Claude Code projects. This repo contains the hooks, skills, agents, commands, templates and rules that power an agentic development workflow with Night Shift.

## What's included

| Folder | Purpose |
|--------|---------|
| `CLAUDE.md` | Repo-level context: commands, conventions, architecture, model rules |
| `AGENTS.md` | Agent pointers: always-on rules and available skills |
| `.claude/settings.json` | Hook wiring, permissions, default subagent model |
| `.claude/hooks/` | Guardrail scripts (branch protection, secrets, protected paths, formatting, affected checks) |
| `.claude/skills/` | Pipeline skills (`/build`, `never-release-production`) |
| `.claude/agents/` | Subagent definitions (reviewer, verifier, plan-reviewer) |
| `.claude/commands/` | Slash commands (`/review`, `/review-fix`) |
| `.claude/templates/` | Plan and spec document templates |
| `.claude/rules/` | Architecture and convention rules (add your own) |
| `.claude/protected-paths.json` | Protected path definitions |
| `scripts/git-hooks/` | Client-side git hooks (pre-push, pre-commit) |

## How to use

1. Copy the contents of this repo into your project's root
2. Update `CLAUDE.md` with your project's commands, conventions and architecture
3. Update `AGENTS.md` with your project's skills and rules
4. Update `.claude/protected-paths.json` with your protected areas
5. Update `.claude/hooks/affected-checks.mjs` with your project's build/test/lint commands
6. Update `.claude/hooks/lib/prod-commands.mjs` with your deploy commands
7. Add decision rules to `.claude/rules/` for your architecture
8. Configure Night Shift to use this repo's board

## Requirements

- Node.js 24+
- Claude Code
- Linear (for ticket management)
- Night Shift (for agent orchestration)
