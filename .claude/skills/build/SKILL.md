---
name: build
description: >-
  Take one Linear issue from spec to ready PR in feature, bugfix or chore mode.
  `/build <ISSUE-ID>` runs the full pipeline. `/build --spec <ISSUE-ID>` writes
  only the spec. `/build --spec --plan <ISSUE-ID>` writes both spec and an early plan.
---

# /build

One Linear ticket from spec to a ready PR.

## Modes

- `/build <ID>`: full pipeline (spec if missing → plan → build → PR)
- `/build --spec <ID>`: write the Spec document only, then stop
- `/build --spec --plan <ID>`: write both Spec and an early Plan, then stop

## Steps

### 1. Spec (if missing)

Read the ticket. Ask clarifying questions (at least one, always), each with the answer you would assume. Wait for the user. Write the Spec as a Linear document on the ticket.

### 2. Plan

Read the Spec and the current code on the base branch. Write the Plan as a Linear document on the ticket, covering:
- What files to change/create
- What tests to write
- Protected paths needed (if any)

### 3. Build

Create the branch (`<type>/<ticket-id>`), write the code, write tests, and open a PR. The PR description uses three sections: What changed, What you need to do, Details.

### 4. Verify

Run build, test and lint. Fix anything that fails. Report the summary.

## Rules

- Never release to production
- Never skip, weaken or delete a failing test
- No code comments (use PR description or ticket)
- Branch naming: `<feature|bugfix|chore>/<ticket-id>`
- Plan is a Linear document, local copy at `.claude/plans/<TICKET-ID>.md` (gitignored)
