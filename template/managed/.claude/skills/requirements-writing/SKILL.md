---
name: requirements-writing
description: How to write business and functional requirements - business language, FR numbering, EARS patterns, acceptance criteria in Given/When/Then, non-functional requirements, open questions, Jira wiki markup. Use when drafting or refining requirements, user stories or acceptance criteria.
---

# Requirements writing

## Voice
- Describe WHAT the system does for its users, never HOW the code implements it.
- Business language: "The system allows...", "When a customer...". Present tense, active voice, short sentences.
- No class, method, table or framework names in functional requirements.
- Reuse the exact terminology of existing Jira/Confluence text; keep a business rule's wording unless it changes.

## Structure
- **Actors** and **triggers** first; then main flow, alternative flows, business rules, constraints.
- Functional requirements as `FR-N`, one testable statement each. Use EARS patterns:
  - Ubiquitous: "The system shall <response>."
  - Event: "When <trigger>, the system shall <response>."
  - State: "While <state>, the system shall <response>."
  - Unwanted: "If <condition>, then the system shall <response>."
  - Optional: "Where <feature is enabled>, the system shall <response>."
- Acceptance criteria per FR in Given / When / Then, including at least one negative case.
- Non-functional requirements (`NFR-N`) only when they are measurable: "p95 < 300 ms at 50 rps", not "fast".
- Out of scope: list what is explicitly not included.

## Quality checks before showing the draft
- Every FR is atomic (no "and" joining two behaviours), testable, unambiguous ("quickly", "etc.", "appropriate"
  are banned), and traceable to the source (Jira field, Confluence page, user statement).
- Every open question has a recommended answer so the user can just confirm.
- Conflicts between sources are listed, not silently resolved.

## Jira wiki markup (when writing to Jira Server/DC)
- Heading `h3. Functional requirements`, bold `*FR-1.*`, bullets `*`, tables `||head||` / `|cell|`.
- Append to the existing description; never overwrite screenshots or text already there.
