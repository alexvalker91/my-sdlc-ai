---
description: Fill docs/sdlc/PROJECT.md from the codebase - Java version, build tool, modules, frameworks, build and test commands
---

Goal: a correct, short `docs/sdlc/PROJECT.md` that every SDLC command can rely on.

1. Inspect the repository: `pom.xml` / `build.gradle(.kts)` (and module files), wrapper scripts (`mvnw`, `gradlew`),
   `src/main/resources/application*.yml|properties`, migration folders, test folders, CI files
   (`.gitlab-ci.yml`), existing README/CONTRIBUTING, `git log --oneline -20` for commit and branch conventions.
2. Determine: Java version, Spring Boot version, modules, persistence, messaging, test frameworks, how
   integration tests are separated (profiles, failsafe, source sets), formatter / static analysis plugins.
3. Derive the exact commands (prefer the wrapper). Run the compile command and the unit test command once to
   confirm they work; report duration and result. Do not run anything that deploys or publishes.
4. Update `docs/sdlc/PROJECT.md`, keeping any values the user already filled in. Mark anything you could not
   determine as `TODO(ask)`.
5. Show the user a short summary of what you detected and ask only for the `TODO(ask)` values
   (Jira key, GitLab project path, Confluence space), each with a suggested answer.

Arguments (optional hints from the user): $ARGUMENTS
