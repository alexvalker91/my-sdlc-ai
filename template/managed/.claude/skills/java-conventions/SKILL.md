---
name: java-conventions
description: Java 21 / Spring Boot 3 coding conventions - package layout, layering, records, Optional, exceptions, null handling, transactions, REST, persistence, logging, configuration. Use when writing, changing or reviewing Java production code.
---

# Java conventions

Project rules in `docs/sdlc/PROJECT.md` and `docs/sdlc/LEARNINGS.md` win over this file.
Match the existing code style of the module before applying any rule below.

## Structure
- Package by feature, layer inside: `com.acme.orders.api | domain | infra`.
- Controllers are thin: validate, map DTO <-> domain, delegate. No business logic, no repositories.
- Domain services hold business rules and do not depend on web or persistence types.
- Do not leak JPA entities out of the service layer; map to DTOs or domain records.

## Language
- Java 21: `record` for DTOs and value objects, sealed interfaces for closed hierarchies,
  pattern matching `switch`, text blocks for SQL/JSON in tests. `var` only when the type is obvious.
- Immutability by default: `final` fields, `List.copyOf`, no setters on domain objects unless the framework requires it.
- `Optional` only as a return type. Never as a field or parameter. Never call `.get()` without a check; prefer `orElseThrow`.
- No `null` in public APIs. Validate inputs at the boundary (`@Valid`, `Objects.requireNonNull`).
- Constructor injection only (`@RequiredArgsConstructor` or explicit constructor). No field `@Autowired`.

## Errors
- Throw specific unchecked domain exceptions (`OrderNotFoundException`), map them once in a `@RestControllerAdvice`
  to RFC 7807 `ProblemDetail`.
- Never swallow exceptions. Never `catch (Exception e)` without rethrow or a documented reason.
- Error messages state what failed and with which identifier, never secrets or personal data.

## Spring
- `@Transactional` on service methods, not controllers or repositories; `readOnly = true` for queries.
  Remember self-invocation bypasses the proxy.
- Configuration via `@ConfigurationProperties` records with validation, not scattered `@Value`.
- Schema changes only via migrations (Flyway/Liquibase), never `ddl-auto=update` outside local dev.
- Avoid N+1: check generated queries for collections; use fetch joins or entity graphs deliberately.
- REST: plural nouns, correct status codes (201 + Location on create, 204 on delete, 409 on conflict),
  pagination for lists, backward-compatible changes only unless the design says otherwise.

## Logging and security
- SLF4J with placeholders: `log.info("Order {} cancelled", id)`. No string concatenation, no `System.out`.
- Never log tokens, passwords, full card numbers, or request bodies containing personal data.
- Parameterised queries only. Validate and bound all external input (size, range, format).
- Secrets from environment / secret store, never in `application.yml` committed to git.

## Change discipline
- Surgical edits: change only what the task needs. No drive-by reformatting or renames in unrelated code.
- Public API change (REST, events, shared library): note it in `implementation.md` and the MR description.
- No new dependency without stating why in the plan; prefer what the project already uses.
