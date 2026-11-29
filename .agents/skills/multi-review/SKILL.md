---
name: multi-review
description: Use when the user asks for a multi-review
---

# Multi-Review

Run an independent code review in parallel across three `xhigh` delegates—**GPT Sol**, **Opus**, and **Neon**—and report verified findings to the user.

## Setup

1. Determine the review target from context: uncommitted changes, current branch diff against the base branch, or the specified PR (include uncommitted changes if present).
2. Call `orchestrator_capabilities` to resolve the latest available model ID and `xhigh` effort option for each reviewer:
   - **GPT Sol** (`gpt-*-sol`, e.g. `reasoningEffort: "xhigh"`)
   - **Opus** (`claude-opus-*`, e.g. `effort: "xhigh"`)
   - **Neon** (`gemini-*-neon`, e.g. `thought_level: "xhigh"`)
3. Launch all three reviewers in parallel with `delegate_task` (`role: "review"`, `mode: "async"`). Use `isolation: "shared"` when uncommitted changes are included.
4. **Usage limits**: If any model cannot be launched or fails due to usage/rate/quota limits, skip that model without substituting another and report the skipped model and reason to the user.

## Reviewer Prompt Requirements

Include all of the following in each delegate's `task`:

- **Target**: exact branch/PR/uncommitted diff scope to review.
- **What to look for**:
  - **Issues**: bugs, regressions, edge cases, logic/type/security flaws.
  - **Improvements**: only genuine, high-value code improvements tightly scoped to the changed code—no nitpicks, no speculative refactors, no scope creep.
- **Prove every issue**: Do not report theoretical or unverified issues. Prove each issue is real by running it (targeted test, repro script/command, typecheck, or build) and include the proof. Do not modify tracked files or leave temporary files in the repo (parallel reviewers share the workspace; put any temporary repro scripts in `/tmp`).
- **Required finding format**: Return a list of findings (or state none were found). Each finding must include:
  - **Type**: `Issue` or `Improvement`
  - **Priority**: `High`, `Medium`, or `Low`
  - **Location**: file path(s) and line number(s)
  - **What**: concise description of the issue or improvement
  - **Why**: why it is a problem (including execution proof for issues) or why the improvement is worth implementing

## Reporting Results

- Wait for all active reviewers to finish before responding.
- Present findings ordered by priority (`High` → `Medium` → `Low`), deduplicating overlapping findings while noting which reviewer(s) raised each one.
- Preserve each finding's **What**, **Why** (with proof for issues), **Location** (files and line numbers), and **Priority**.
- Explicitly list any reviewer skipped due to usage limits.
- Do not edit code to fix findings unless the user asks.
