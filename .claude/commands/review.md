---
description: Coordinate the review agents on one open PR and post one comment with their findings. Run by hand only; changes no files.
argument-hint: '<PR number>'
---

Run a code review on PR $ARGUMENTS.

1. Read the PR's diff
2. Run the reviewer agent against the diff
3. Collect findings
4. Post a single review comment on the PR with numbered findings grouped by severity
