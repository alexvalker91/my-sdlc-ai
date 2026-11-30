---
description: Phase 4 - implement plan tasks with TDD and verified builds
argument-hint: <work-folder or KEY> [task number | all]
---

Arguments: $ARGUMENTS (default: the most recent folder with `phase: implement`, all open tasks).

1. Use the `sdlc-workflow` skill. Gate: `plan.md` approved, the work branch is checked out
   (`git branch --show-current`), the working tree has no unrelated changes (ask if it does).
2. For each open task in order, delegate to the `java-developer` agent with: the folder, the task text,
   and "commit locally after the task passes verify". One task per agent call, so each gets a fresh context.
3. After each task: read the agent's verification table. If it reports a failure or a deviation from the plan,
   stop and ask the user how to proceed (fix, change plan, or skip with reason).
4. When all tasks are done: run the full verify command from `PROJECT.md` yourself and confirm it passes.
   Set `phase: test` in `STATUS.md`. Suggest `/sdlc-test <folder>`.
