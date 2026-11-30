---
description: Run a feature end to end - requirements, design, plan, implement, test, review - stopping for approval after each phase
argument-hint: <JIRA-KEY | free text>
---

Input: $ARGUMENTS

Run the phases in order by following the instructions of the matching commands in `.claude/commands/`:
`sdlc-requirements` -> `sdlc-design` -> `sdlc-plan` -> `sdlc-implement` -> `sdlc-test` -> `sdlc-review`.
Read each command file before running its phase.

- After each phase, show the summary and wait for the user's approval before starting the next one.
- The user may say "skip design" for a small change; record the reason in `STATUS.md`.
- If the user says "go on without stopping", continue between local phases without asking, but still stop for
  open questions, failed gates, and every external write (Jira, Confluence, GitLab, push).
- Stop after review. Opening the MR is a separate step: suggest `/sdlc-mr <folder>`.
