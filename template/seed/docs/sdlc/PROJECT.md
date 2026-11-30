# Project profile

Fill this in once; every SDLC command reads it. `/sdlc-init-project` can fill it from the code for you.
Keep it short: it is injected into every session.

## Basics
- Name:
- Purpose (1-2 sentences):
- Jira project key:            <!-- e.g. ABC -->
- GitLab project path:         <!-- e.g. group/subgroup/repo -->
- Default branch:              main
- Branch naming:               feature/<KEY>-<slug>, bugfix/<KEY>-<slug>
- Commit message format:       <KEY>: <imperative summary>

## Stack
- Java:                        21
- Framework:                   Spring Boot 3.x
- Build tool:                  Maven            <!-- Maven | Gradle -->
- Modules:                     <!-- list Maven modules / Gradle subprojects, or "single module" -->
- Persistence:                 <!-- e.g. PostgreSQL + Spring Data JPA + Flyway -->
- Messaging / integrations:    <!-- e.g. Kafka, REST clients -->

## Commands
<!-- Use the wrapper if the repo has one (./mvnw, ./gradlew). -->
- Compile:                     ./mvnw -q -DskipTests compile
- Unit tests:                  ./mvnw -q test
- Single test class:           ./mvnw -q test -Dtest=ClassName
- Integration tests:           ./mvnw -q verify -Pintegration     <!-- or "none" -->
- Full verify (pre-MR):        ./mvnw -q verify
- Format / static checks:      <!-- e.g. ./mvnw spotless:apply, checkstyle:check, or "none" -->

## Conventions
- Package layout:              <!-- e.g. by feature: com.acme.orders.{api,domain,infra} -->
- Test frameworks:             JUnit 5, AssertJ, Mockito, Testcontainers
- Test naming:                 <!-- e.g. methodName_condition_expectedResult -->
- Coverage expectation:        <!-- e.g. new code >= 80% lines (JaCoCo) -->

## Integrations (optional)
- Confluence space / root page for this project:
- Definition of Done link:
