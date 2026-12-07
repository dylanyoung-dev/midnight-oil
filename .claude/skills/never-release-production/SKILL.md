---
name: never-release-production
description: >-
  Hard prohibition: the agent must never release to production. Production
  release is a manual human action only.
---

# Never release to production

**No override.** An agent must never:
- Merge a PR
- Push to main
- Run a deploy workflow or script targeting production
- Publish a package to a production channel
- Run `vercel --prod` or equivalent

Production releases are a human action. When the work is ready, stop and tell the user what is ready to release and how.
