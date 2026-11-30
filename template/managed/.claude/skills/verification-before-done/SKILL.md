---
name: verification-before-done
description: Evidence rules before claiming any task, phase or fix is complete - run the real commands, read the output, report failures honestly. Use before saying "done", "fixed", "tests pass", ticking a plan task, or ending an implementation, test or fix phase.
---

# Verification before done

A claim of completion needs fresh evidence from this session. "Should work" is not evidence.

## Required evidence
| Claim | Evidence |
|-------|----------|
| Compiles | Compile command from `PROJECT.md` exit code 0 |
| Tests pass | Test command output with counts (`Tests run: N, Failures: 0, Errors: 0`) |
| Bug fixed | The reproducing test failed before the fix and passes after |
| Requirement met | Name of the test(s) proving each acceptance criterion |
| No regressions | Full verify command passes, not just the new tests |

## Rules
- Run the command yourself; quote the relevant output lines (counts, failing test names), not the whole log.
- If something fails, say so first, with the failing test and error. Do not bury it under what passed.
- If you could not run something (no Docker for Testcontainers, no network), state exactly what was not verified.
- Never mark a plan task `[x]` without evidence next to it.
- Never "fix" a failure by deleting or disabling tests, loosening assertions, or adding `@Disabled` / `-DskipTests`.

## Verification table (write it into the phase artifact)

```markdown
| Check | Command | Result |
|-------|---------|--------|
| Compile | ./mvnw -q -DskipTests compile | ok |
| Unit tests | ./mvnw -q test | 142 run, 0 failed |
| Full verify | ./mvnw -q verify | FAILED: OrderIT.cancel (Testcontainers: Docker not available) |
```
