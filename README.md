# my-sdlc-ai

AI-SDLC для **Claude Code CLI** на Java-проектах. Агенты по ролям, slash-команды по фазам, скиллы, защитные
хуки и подключение MCP (Jira, GitLab, Confluence, Playwright) ставятся в проект одной командой `npx`.

Нужен только Node.js 18+. Зависимостей нет.

## Установка

В корне Java-проекта:

```bash
npx github:alexvalker91/my-sdlc-ai init
```

Установщик спросит, какие MCP-серверы добавить. Без вопросов:

```bash
npx github:alexvalker91/my-sdlc-ai init --mcp epam-jira,epam-gitlab,confluence   # или all / none
```

Дальше:

```bash
cp .env.example .env          # заполнить токены; .env уже в .gitignore
set -a; source .env; set +a   # экспортировать токены для MCP
claude
> /sdlc-init-project          # заполнит docs/sdlc/PROJECT.md по коду
> /sdlc-help
```

Другие команды установщика:

| Команда | Что делает |
|---------|------------|
| `update` | Обновить файлы кита до текущей версии. Ваши правки в файлах кита сохраняются (`--force` перезапишет) |
| `doctor` | Проверить установку, токены MCP, `.gitignore`, наличие `pom.xml`/`build.gradle` |
| `uninstall` | Удалить всё, что поставил кит. Отредактированные файлы и `docs/sdlc/` остаются |

Общие флаги: `--dir <path>`, `--dry-run`, `--yes`, `--force`.
Конкретная версия: `npx github:alexvalker91/my-sdlc-ai#v0.1.0 update`.

## Процесс

```
/sdlc-requirements → /sdlc-design → /sdlc-plan → /sdlc-implement → /sdlc-test → /sdlc-review → /sdlc-mr
        BA              architect      architect      developer         QA          reviewer     (с подтверждением)
```

`/sdlc-feature ABC-123` проводит фазы 1–6 подряд и после каждой ждёт одобрения.
`/sdlc-fix ABC-456` чинит баг: падающий тест → корневая причина → исправление → проверка → ревью.
`/sdlc-learn` после работы превращает уроки сессии в правила `docs/sdlc/LEARNINGS.md`.

Каждая фаза пишет Markdown-артефакт в `docs/sdlc/work/<KEY>-<slug>/`:
`requirements.md`, `design.md`, `plan.md`, `implementation.md`, `test-report.md`, `review.md`, `mr.md`.
Текущая фаза хранится в `STATUS.md`. Хук SessionStart напоминает о незавершённой работе после `/clear` и
сжатия контекста. Артефакты коммитятся вместе с кодом, и ревьюер MR видит, откуда взялось решение.

Переход к следующей фазе возможен, только когда выполнены условия текущей. Подробно они описаны в
`.claude/skills/sdlc-workflow/SKILL.md`.

## Агенты

| Агент | Модель | Роль |
|-------|--------|------|
| `business-analyst` | sonnet | Требования FR-N с acceptance criteria из Jira, Confluence или описания |
| `java-architect` | opus | Дизайн по реальному коду и план из небольших TDD-задач |
| `java-developer` | sonnet | Реализация и баг-фиксы строго через TDD, с проверкой сборки |
| `qa-engineer` | sonnet | Матрица «критерий → тест», недостающие тесты, отчёт |
| `code-reviewer` | opus | Независимое ревью диффа или MR, только чтение |
| `code-grounder` | sonnet | Проверяет утверждения о коде, возвращает `path:line` и уверенность |
| `create-requirements-tat` | sonnet | Jira-задача + GitLab-коммит → требования в Jira и правка страницы Confluence TAT (EPMPAY) |

Скиллы: `sdlc-workflow`, `java-conventions` (Java 21, Spring Boot 3), `java-testing` (JUnit 5, AssertJ,
Mockito, Testcontainers), `verification-before-done`, `code-review-rubric`, `requirements-writing`.

## Безопасность

- Запись в Jira, Confluence и GitLab, `git push` и создание MR выполняются только после показа точного
  содержимого и явного «да».
- В `.claude/settings.json` запрещены merge и approve MR, force-push, `git reset --hard` и чтение `.env`.
  Хук `bash-guard` дублирует эти запреты.
- Хук `prompt-guard` блокирует промпт с токеном, ключом или номером карты.
- Токены лежат только в `.env`. В `.mcp.json` они записаны как `${VAR}`, а установщик создаёт `.env.example`
  с одними именами переменных.

## Что куда ставится

```
.claude/agents/          агенты                      ┐
.claude/commands/        slash-команды               │ управляет кит:
.claude/skills/          скиллы                      │ обновляются через update,
.claude/sdlc/hooks/      хуки (Node)                 │ ваши правки не затираются
.claude/sdlc/templates/  шаблоны артефактов          │
.claude/sdlc/manifest.json  что и с каким хешем поставлено ┘
.claude/settings.json    добавляются deny-правила и хуки, ваши настройки сохраняются
.mcp.json                добавляются выбранные серверы, существующие не трогаются
CLAUDE.md                блок между маркерами my-sdlc-ai:start/end
docs/sdlc/PROJECT.md     профиль проекта      ┐ создаются один раз,
docs/sdlc/LEARNINGS.md   выученные правила    ┘ дальше принадлежат проекту
```

## Настройка под проект

- `docs/sdlc/PROJECT.md`: команды сборки и тестов, ключ Jira, путь GitLab, конвенции.
- `docs/sdlc/LEARNINGS.md`: правила проекта. Они важнее общих скиллов.
- Любой файл в `.claude/` можно править. `update` сохранит правку и сообщит об этом.

## Разработка кита

```bash
npm test                                          # тесты установщика, хуков и проверки контента
node bin/cli.mjs init --dir /tmp/demo --mcp none  # локальная установка для проверки
```

Структура: `bin/cli.mjs` (CLI), `lib/` (установка и слияние конфигов), `config/` (каталог MCP, settings),
`template/managed/` (файлы, которыми управляет кит), `template/seed/` (создаются один раз), `test/`.

При изменении содержимого кита поднимайте `version` в `package.json` и ставьте тег `vX.Y.Z`.

## Планы

- Интеграция с TAT (агенты и скиллы автотестов).
- Стек-пакеты: Gradle Kotlin DSL, Quarkus и другие.

## Лицензия

MIT
