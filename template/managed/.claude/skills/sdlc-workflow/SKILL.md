---
name: sdlc-workflow
description: The my-sdlc-ai process - phases, artifact folder layout, STATUS.md format, phase gates, autonomy and confirmation rules. Use whenever running any /sdlc-* command, resuming work from docs/sdlc/work/, or deciding what phase comes next.
---

# SDLC workflow

## Phases

| # | Phase | Command | Agent | Output in `docs/sdlc/work/<KEY>-<slug>/` |
|---|-------|---------|-------|-------------------------------------------|
| 1 | Requirements | `/sdlc-requirements` | business-analyst | `requirements.md` |
| 2 | Design | `/sdlc-design` | java-architect | `design.md` |
| 3 | Plan | `/sdlc-plan` | java-architect | `plan.md` |
| 4 | Implement | `/sdlc-implement` | java-developer | code + tests, `implementation.md` |
| 5 | Test | `/sdlc-test` | qa-engineer | tests, `test-report.md` |
| 6 | Review | `/sdlc-review` | code-reviewer | `review.md` |
| 7 | Merge request | `/sdlc-mr` | (main session) | GitLab MR, `mr.md` |
| - | Bug fix | `/sdlc-fix` | java-developer | `fix.md` |
| - | Learn | `/sdlc-learn` | (main session) | `docs/sdlc/LEARNINGS.md` |

Small changes may skip phase 2: the plan then records "Design: skipped - <reason>".
Phase 3 may be merged into 2 for a single-task change. Never skip 1, 4, 6.

## Work folder

- Name: `<KEY>-<slug>`, e.g. `ABC-123-order-cancellation`. No Jira key: `LOCAL-<yyyymmdd>-<slug>`.
- Templates: `.claude/sdlc/templates/<artifact>.md`. Copy the template, fill every section, delete only
  sections the template marks optional.
- `STATUS.md` is the single place for progress. Update it at the end of every phase:

```markdown
phase: design            # requirements | design | plan | implement | test | review | mr | done
updated: 2026-01-31
jira: ABC-123
branch: feature/ABC-123-order-cancellation

## Log
- 2026-01-30 requirements approved by user
- 2026-01-31 design drafted, 2 open questions

## Open questions
- Q1 ...
```

## Gates (a phase starts only when the previous gate holds)

1. Requirements: every requirement is testable, open questions are answered or explicitly deferred,
   user approved the file.
2. Design: every requirement maps to a design element; API/DB changes are listed; risks are named.
3. Plan: tasks are small (one reviewable commit each), ordered, each with acceptance checks and test names.
4. Implement: `PROJECT.md` "Full verify" command passes; every plan task is ticked with evidence.
5. Test: every acceptance criterion has at least one automated test that was seen failing and then passing.
6. Review: no open `blocker` or `major` findings.
7. MR: user confirmed title, description, target branch.

If a gate fails, stay in the phase, write the reason to `STATUS.md`, and tell the user.

## Confirmation rules (never waived)

- Writes to Jira, Confluence, GitLab, `git push`, and MR creation: show the exact payload, ask, wait for "yes".
- Never merge or approve an MR, never force-push, never rewrite pushed history.
- Local file edits inside the work folder and the code repo need no confirmation.

## Working modes

- **Interview**: user is present and answers. Ask at most 3 questions at a time, each with your recommended answer.
- **Draft-then-refine** (default when the input is rich): write the full artifact, then list assumptions and
  open questions at the top so the user can correct them in one pass.

## Grounding

- Any statement about existing code must cite `path:line`. If you did not open the file, you do not know.
- When docs and code disagree, code wins; record the mismatch in `STATUS.md` under "Open questions".
- Use the `code-grounder` agent to verify claims you are not sure about.
