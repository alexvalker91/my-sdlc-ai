## AI-SDLC (my-sdlc-ai)

This project uses the my-sdlc-ai kit. Run `/sdlc-help` for the command list.

- Project profile, build and test commands: `docs/sdlc/PROJECT.md`. Read it before building or testing.
- Learned project rules: `docs/sdlc/LEARNINGS.md`. They override generic guidance.
- Work artifacts: `docs/sdlc/work/<KEY>-<slug>/`. Each folder has a `STATUS.md` with the current phase.
- Source of truth when sources disagree: code > LEARNINGS.md > approved design > requirements > Jira/Confluence text.
- Never write to Jira, Confluence or GitLab, and never push, without showing the exact change and getting an explicit "yes" from the user.
- Never merge or approve a merge request. Never force-push. Never read or print `.env`.
