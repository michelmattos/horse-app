---
name: create-pr
description: Use when the user asks to create a PR
---

# Create PR

## Title

Follow Conventional Commits (`<type>(<optional scope>): <description>`), under 72 characters, no trailing period.

## Description

```markdown
## Why

<1–3 sentences on the problem or need. Link relevant issues if known.>

## How

<Concise explanation of the approach, behavior changes, or non-obvious trade-offs.>

## Evidence

<Screenshots and/or videos proving the solution works.>
```

Write like a human engineer explaining the change to a teammate:

- Be direct and concise; skip filler openers ("This PR introduces...").
- Avoid AI fluff ("comprehensive", "robust", "seamless"), emoji headers, and decorative tables.
- Explain intent and trade-offs—do not narrate the diff file by file.

## Evidence & `gh --attach`

- Capture screenshots (before/after for UI changes or visual fixes) and/or a short video (for interactive flows) proving the change works.
- Save temporary media outside the repo (e.g., `/tmp/pr-evidence/`) so it is never committed.
- If the change has no visual or interactive surface, state briefly in `## Evidence` why media does not apply and what verification ran.
- Upload media with repeatable `--attach <path>` flags on `gh pr create` (requires `gh` v2.99.0+):
  - Reference the exact same local path in the body so `gh` rewrites it in place: `![alt text](/tmp/pr-evidence/after.png)` for images, or a bare path on its own line (`/tmp/pr-evidence/demo.mp4`) for videos.
  - Never append `#alt` text to video paths (only supported on appended images).
  - If `gh` lacks `--attach`, report the version error instead of silently dropping evidence.
