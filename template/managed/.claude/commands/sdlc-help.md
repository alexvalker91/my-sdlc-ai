---
description: Show the my-sdlc-ai commands, the current work in progress and what to do next
---

Print this overview for the user (in the user's language), then list folders in `docs/sdlc/work/`
with their `phase:` from `STATUS.md` and suggest the next command for the most recent one.
If `docs/sdlc/PROJECT.md` still has empty Basics fields, suggest `/sdlc-init-project` first.

| Command | What it does |
|---------|--------------|
| `/sdlc-init-project` | Fill `docs/sdlc/PROJECT.md` from the codebase (build tool, modules, commands) |
| `/sdlc-requirements <JIRA-KEY or text>` | Phase 1: requirements.md with FR-N and acceptance criteria |
| `/sdlc-design <work-folder>` | Phase 2: design.md grounded in the real code |
| `/sdlc-plan <work-folder>` | Phase 3: plan.md, small TDD tasks |
| `/sdlc-implement <work-folder> [task]` | Phase 4: TDD implementation, task by task |
| `/sdlc-test <work-folder>` | Phase 5: coverage matrix, missing tests, test-report.md |
| `/sdlc-review [work-folder or MR URL]` | Phase 6: independent review, review.md |
| `/sdlc-mr <work-folder>` | Phase 7: push branch and open a GitLab merge request (with confirmation) |
| `/sdlc-feature <JIRA-KEY or text>` | Run phases 1-6 with a stop for approval after each |
| `/sdlc-fix <JIRA-KEY or bug description>` | Reproduce with a failing test, root-cause, fix, verify |
| `/sdlc-learn` | Turn lessons from this session into rules in LEARNINGS.md |
| `/sdlc-status [work-folder]` | Show the phase, gates and open questions |

Agents: business-analyst, java-architect, java-developer, qa-engineer, code-reviewer, code-grounder,
create-requirements-tat (Jira + GitLab commit -> requirements for the TAT Confluence space).
