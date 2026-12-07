# Branch guard

Never change `main`, `uat` or `releases/*` directly. Work on `<feature|bugfix|chore>/<ticket-id>` from the latest release branch or main; the plan is the ticket's Linear document "Plan", with a local working copy `.claude/plans/<TICKET-ID>.md` (gitignored, never committed); changes land by PR.
