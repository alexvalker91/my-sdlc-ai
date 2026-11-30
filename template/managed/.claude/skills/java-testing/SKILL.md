---
name: java-testing
description: Java test strategy and TDD - test pyramid, JUnit 5, AssertJ, Mockito, Spring slice tests, Testcontainers, MockMvc/RestAssured, test naming, flaky-test rules, running single tests with Maven or Gradle. Use when writing or reviewing tests, doing TDD, or deciding which test layer covers a requirement.
---

# Java testing

## Choosing the layer (cheapest that proves the behaviour)
| What | Layer | Tools |
|------|-------|-------|
| Business rule, calculation, validation | Unit | JUnit 5 + AssertJ, plain objects; Mockito only for collaborators at the boundary |
| Controller contract (status, JSON, validation errors) | Web slice | `@WebMvcTest` + MockMvc, service mocked |
| Repository query, mapping, migration | Data slice | `@DataJpaTest` + Testcontainers (real DB engine, never H2 if prod is not H2) |
| Wiring across layers, transactions, messaging | Integration | `@SpringBootTest` + Testcontainers, sparingly |
| External HTTP dependency | Integration | WireMock |

Each acceptance criterion gets at least one test at the lowest layer that can prove it.

## TDD loop (per behaviour)
1. Write one failing test named after the behaviour. Run it. **See it fail for the right reason**
   (assertion, not compilation or wiring). Record the failure line.
2. Write the minimum code to pass. Run the single test, then the module's tests.
3. Refactor with tests green. Run again.
Never write production code for a behaviour before its test has been seen failing.

## Running
- Maven single test: `./mvnw -q test -Dtest=OrderServiceTest#cancel_whenShipped_throws`
- Gradle single test: `./gradlew test --tests 'com.acme.OrderServiceTest.cancel_whenShipped_throws'`
- Use the commands in `docs/sdlc/PROJECT.md` when present.

## Style
- Name: `method_condition_expected` or a `@DisplayName` sentence, consistent with the module.
- Arrange / Act / Assert blocks; one behaviour per test; AssertJ fluent assertions with meaningful messages.
- `@ParameterizedTest` for boundary tables (min, max, min-1, max+1, empty, null).
- Test data via small builders/factories, not copy-pasted constructors.
- Verify interactions with Mockito only when the interaction *is* the behaviour (e.g. event published).
  Do not mock types you own just to get coverage; do not mock value objects.

## Reliability
- No `Thread.sleep`. Use Awaitility for async.
- No dependence on test order, wall clock (inject `Clock`), random ports conflicts, or shared mutable state.
- A test that fails intermittently is a bug: report it, do not retry it into green.
- Never delete, disable (`@Disabled`) or weaken an existing assertion to make a build pass without user approval.

## Coverage
- Cover: happy path, each business rule branch, each validation error, boundaries, not-found, conflict,
  authorisation denial when relevant.
- Coverage numbers are a hint; a missing acceptance criterion test is a defect even at 100% lines.
