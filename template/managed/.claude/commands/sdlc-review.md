---
description: Phase 6 - independent code review of the branch (or a GitLab MR) against requirements and the rubric
argument-hint: [work-folder | KEY | GitLab MR URL] [--comment]
---

Arguments: $ARGUMENTS

**Local branch (default):**
1. Use the `sdlc-workflow` skill. Delegate to the `code-reviewer` agent with the work folder and base branch.
2. Save the result as `review.md` in the work folder. Show the user the findings, most severe first.
3. If there are `blocker`/`major` findings: offer to fix them via the `java-developer` agent (one call per
   finding group), then re-run the review on the new diff. Repeat until none are left or the user stops.
4. On a clean verdict: `phase: mr`. Suggest `/sdlc-mr <folder>`.

**GitLab MR URL:**
1. Fetch the MR diff with the `epam-gitlab` MCP tools (do not use WebFetch for git.epam.com).
2. Check out nothing; give the `code-reviewer` agent the diff and the MR description.
3. Show findings. Only with `--comment` and an explicit "yes" from the user after showing each comment's exact
   text, post them as MR discussion notes. Never approve or merge.
