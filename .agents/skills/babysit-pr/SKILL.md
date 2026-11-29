---
name: babysit-pr
description: Use when the user asks to babysit a PR
---

# Babysit PR

Watch the PR in a loop, fix failures and review feedback, and do not stop until the exit criteria are met.

## Exit Criteria

Stop only when all of the following hold:

- All CI checks pass on the current `HEAD` commit (none pending or failing).
- Greptile (`greptile-apps[bot]`) has finished its initial review (and any re-review directly triggered by the user), and either approved it or all of its review comments have been addressed.
- Every PR and inline review comment has been addressed (fixed or replied to).

Stop early and escalate to the user if blocked on a product decision, missing permissions/secrets, or a persistent external outage.

## Watch Loop

1. Check CI status on `HEAD`, Greptile's review status, and all unresolved PR/review comments.
2. If CI checks or an active Greptile review are still pending, wait and re-check (use a native PR watch tool if available; otherwise poll every 30–60s).
3. Never retrigger Greptile (do not post `@greptileai review`—it costs credits). Only address the initial Greptile review; after pushing new commits, do not wait for another Greptile review unless the user directly retriggers it.
4. After pushing fixes, repeat from step 1 on the new `HEAD` commit.

## Addressing Issues & Comments

- **Failing checks**: Fix the root cause and verify locally before pushing. Never silence failures by disabling lint rules or weakening tests. For obvious transient CI flakes, rerun the failed job once before changing code.
- **Valid, in-scope comments**: Implement the minimal fix, push, and reply briefly to the comment thread.
- **False positives or bad suggestions**: Do not change code; reply concisely explaining why the current code is correct.
- **Out-of-scope requests**: Do not make the change; reply that it is out of scope for this PR and note it for the user as a possible follow-up.

## Guardrails

- **No scope creep**: Touch only what is needed to fix failing checks or valid, in-scope review comments. Do not refactor unrelated code or fix pre-existing issues outside this PR's goal.
- **No unrequested merges or force-pushes**: Push normal commits and leave merging to the user unless explicitly asked.
