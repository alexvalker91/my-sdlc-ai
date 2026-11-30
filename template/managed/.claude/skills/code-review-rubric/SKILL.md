---
name: code-review-rubric
description: Code review checklist and severity scale for Java/Spring changes - correctness, requirement coverage, security, data and transactions, API compatibility, tests, maintainability - plus the finding format. Use when reviewing a diff, a merge request, or self-reviewing before an MR.
---

# Code review rubric

## Scope
Review only the diff (`git diff <base>...HEAD`) plus the code needed to understand it.
Read every changed file fully around each hunk. Pre-existing issues are reported separately as `pre-existing`.

## Checklist (in priority order)
1. **Correctness** - logic, edge cases (null, empty, boundaries, concurrency), error paths, off-by-one,
   equals/hashCode, time zones, BigDecimal for money.
2. **Requirements** - every acceptance criterion in `requirements.md` is implemented and tested; nothing extra
   that was not asked for.
3. **Security** - input validation, authorisation on every new endpoint, injection (SQL/JPQL, logs, headers),
   secrets in code or config, personal data in logs, unsafe deserialisation.
4. **Data** - transaction boundaries, lazy loading outside transactions, N+1, migration is backward compatible
   and reversible, indexes for new queries.
5. **API compatibility** - REST/event contract changes, removed fields, changed status codes.
6. **Tests** - each behaviour tested at the right layer, assertions meaningful, no sleeps, no disabled tests.
7. **Maintainability** - follows `java-conventions` and project LEARNINGS; naming; duplication; dead code.

## Severity
- `blocker` - wrong behaviour, data loss, security hole, broken build. Must fix before MR.
- `major` - missing requirement or test, likely bug in an edge case, contract break. Must fix before MR.
- `minor` - maintainability or clarity issue. Fix or justify.
- `nit` - style preference. Optional.
- `pre-existing` - problem not introduced by this diff. Report, do not block.

## Finding format

```markdown
### [major] Cancellation allowed for shipped orders
- Where: src/main/java/com/acme/orders/domain/OrderService.java:88
- Problem: status check uses `!= DELIVERED`, so SHIPPED orders can be cancelled (violates FR-3).
- Scenario: order in SHIPPED -> POST /orders/{id}/cancel -> 204, expected 409.
- Fix: check against the cancellable set {NEW, PAID}; add test `cancel_whenShipped_returnsConflict`.
```

Every finding needs a location, a concrete failure scenario, and a fix direction.
No finding without evidence from the code; if unsure, say "question" instead of a severity.

## Verdict
End with: `Verdict: approve | changes requested` and counts per severity.
