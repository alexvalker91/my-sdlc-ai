---
description: Phase 5 - map acceptance criteria to tests, add missing tests, run suites, write test-report.md
argument-hint: <work-folder or KEY>
---

Work folder: $ARGUMENTS (default: the most recent folder with `phase: test`).

1. Use the `sdlc-workflow` skill. Gate: implementation tasks all ticked with evidence.
2. Delegate to the `qa-engineer` agent: "Test <folder>".
3. If the report lists defects in production code: show them, then (on user approval) delegate each fix to the
   `java-developer` agent with the failing test as the reproduction; re-run step 2 for affected criteria.
4. When every acceptance criterion has a passing test and verify passes: `phase: review`.
   Suggest `/sdlc-review <folder>`.
