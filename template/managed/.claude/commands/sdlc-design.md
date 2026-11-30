---
description: Phase 2 - technical design grounded in the real code (components, API, data, risks, traceability)
argument-hint: <work-folder or KEY>
---

Work folder: $ARGUMENTS (if empty, use the most recently updated folder in `docs/sdlc/work/` whose phase is `design`).

1. Use the `sdlc-workflow` skill. Check the requirements gate: `requirements.md` exists and is approved in
   `STATUS.md`. If not, stop and say which command to run.
2. Delegate to the `java-architect` agent: "Write design.md for <folder>".
3. Spot-check: pick the 2-3 most important claims about existing code in the design and verify them with the
   `code-grounder` agent. Fix the design if any is refuted.
4. Show the user: key decisions, API/DB changes, risks, open questions. Apply answers.
5. On approval: `phase: plan` in `STATUS.md`, log it. Suggest `/sdlc-plan <folder>`.
