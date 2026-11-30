---
description: Show the current phase, gate status and open questions of a work folder
argument-hint: [work-folder or KEY]
---

Work folder: $ARGUMENTS (if empty: list all folders in `docs/sdlc/work/` with phase and last update, then
describe the most recent one).

Use the `sdlc-workflow` skill. For the folder, report:
- phase and branch from `STATUS.md`, and whether the branch is checked out;
- which artifacts exist; for the current phase, which gate conditions hold and which do not;
- plan progress (`[x]` / total tasks) if `plan.md` exists;
- open questions;
- the single next command to run.
Read-only: do not change any file.
