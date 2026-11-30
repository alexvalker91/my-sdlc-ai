---
description: Phase 1 - draft testable requirements (FR-N, acceptance criteria, open questions) from a Jira issue, Confluence page or description
argument-hint: <JIRA-KEY | Jira URL | free text> [Confluence URL]
---

Input: $ARGUMENTS

1. Use the `sdlc-workflow` skill. Determine the work folder `docs/sdlc/work/<KEY>-<slug>/`
   (reuse it if it exists; otherwise create it with `STATUS.md`, `phase: requirements`).
2. Delegate to the `business-analyst` agent with: the input, the work folder path, and the Confluence
   space from `docs/sdlc/PROJECT.md` if set.
3. Show the user: the FR list (one line each), the open questions with recommended answers, and conflicts.
   Ask the user to answer or confirm. Apply the answers to `requirements.md` (yourself or via the agent).
4. When the user approves: set `phase: design` in `STATUS.md` and log the approval.
5. If the agent returned a "Proposed external update" for Jira: show it exactly and ask
   "Add these requirements to the Description of <KEY>?". Only on an explicit yes, append it with the
   Jira MCP tools (keep the existing description). Report the link.
6. Suggest next: `/sdlc-design <folder>` (or `/sdlc-plan` if the change is small; record why design is skipped).
