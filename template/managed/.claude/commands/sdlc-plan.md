---
description: Phase 3 - split the design into small ordered TDD tasks in plan.md
argument-hint: <work-folder or KEY>
---

Work folder: $ARGUMENTS (if empty, use the most recent folder with `phase: plan`).

1. Use the `sdlc-workflow` skill. Gate: `design.md` approved, or `requirements.md` approved and design
   explicitly skipped with a reason.
2. Delegate to the `java-architect` agent: "Write plan.md for <folder>".
3. Check the plan yourself: every FR is covered by at least one task; each task names the tests to write
   first; tasks are ordered so the build stays green. Fix gaps.
4. Show the user the task list (one line each). On approval: create the branch from `PROJECT.md` naming
   (`git switch -c ...` from an up-to-date default branch; ask before stashing anything), record it in
   `STATUS.md`, set `phase: implement`. Suggest `/sdlc-implement <folder>`.
