---
description: Fix a bug - reproduce with a failing test, find the root cause, fix, verify, record in fix.md
argument-hint: <JIRA-KEY | bug description>
---

Input: $ARGUMENTS

1. Use the `sdlc-workflow` skill. Work folder `docs/sdlc/work/<KEY>-<slug>/` with `STATUS.md` (`phase: implement`).
   If a Jira key is given and Jira MCP is available, read the issue (steps, expected vs actual, logs).
2. If the report lacks expected behaviour or reproduction steps, ask the user (max 3 questions with suggested answers).
3. Create the branch `bugfix/<KEY>-<slug>` from the default branch (ask before stashing anything).
4. Delegate to the `java-developer` agent: "Fix this bug in <folder>: <description>. Reproduce with a failing
   test first, find the root cause, fix, verify, write fix.md from .claude/sdlc/templates/fix.md, commit locally."
5. Show: root cause with `path:line`, the reproducing test, verification table, other places with the same pattern.
6. Then run the review phase (`sdlc-review` instructions) on the fix. Suggest `/sdlc-mr <folder>`.
