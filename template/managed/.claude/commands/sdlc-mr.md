---
description: Phase 7 - push the branch and open a GitLab merge request after explicit confirmation
argument-hint: <work-folder or KEY>
---

Work folder: $ARGUMENTS (default: the most recent folder with `phase: mr`).

1. Use the `sdlc-workflow` skill. Gate: `review.md` verdict is approve (or only minor/nit left),
   full verify passed in this session (run it if not), working tree clean.
2. Draft from `.claude/sdlc/templates/mr.md`: title `<KEY>: <summary>`, description with summary, FR coverage,
   test evidence (verification table), API/DB changes, risks, link to the Jira issue.
3. Show the user: branch, target branch, title, full description. Ask: "Push the branch and create this MR?"
4. Only on an explicit yes: `git push -u origin <branch>` (never force), then create the MR with the
   `epam-gitlab` MCP tools (or print the GitLab URL to create it manually if MCP is not configured).
5. Save `mr.md` (URL, title, date) in the work folder; set `phase: done` after the user confirms the MR
   is merged, otherwise leave `phase: mr` and log the MR URL.
6. Suggest `/sdlc-learn` to capture lessons from this work.
