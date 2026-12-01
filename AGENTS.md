---
name: origin-erp-ai-entry
description: Repository-level entry point for AI coding assistants working on the ORIGIN ERP Web client. Defines scope, hard invariants, task routing to the detailed CodeBuddy skill, and verification commands. Read this file before making any code change in this repository.
---

# AGENTS.md · AI Entry Point

Machine-readable conventions for CodeBuddy, Claude Code, Cursor, GitHub Copilot, and other coding assistants. Product context lives in [README](README.md); integration contracts live in [docs/development.md](docs/development.md). This file defines **how to work in the repo**.

## 1. Read order

1. This file — scope, invariants, task routing.
2. `.codebuddy/skills/origin-erp-dev/SKILL.md` — full workflows (CodeBuddy loads it automatically; other assistants should read it manually).
3. Skill references, only when the task needs them:
   - `references/project-map.md` — locate files, component props/emits.
   - `references/conventions.md` — review diffs, failure modes.
   - `references/workflows.md` — scaffolding, test writing, prompt templates.
   - `references/runtime-chains.md` — session, routes, AI SSE, WebSocket, rich text.
   - `references/verification.md` — checks, known issues, handoff format.

## 2. Scope

| Attribute     | Value                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------- |
| Stack         | Vue 3 `<script setup lang="ts">`, TypeScript, Vite, Vue Router, Pinia, Element Plus, ECharts, Axios, Vitest/jsdom |
| Commands root | Repository root; `@` alias → `src/`                                                                               |
| Local backend | `VITE_API_URL`, default `http://localhost:8080` (`.env.development`)                                              |
| Commit hook   | husky → lint-staged → `eslint --fix` + `prettier --write`                                                         |
| Format        | no semicolons, single quotes, 120 columns, 2 spaces, trailing commas, LF                                          |

## 3. Hard invariants

| #   | Rule      | Never                                                 | Instead                                                                   |
| --- | --------- | ----------------------------------------------------- | ------------------------------------------------------------------------- |
| 1   | IDs       | `Number(id)` on backend IDs                           | `string`, `String(id)`                                                    |
| 2   | Requests  | Direct `axios` in a page                              | `src/api/<domain>/*.ts` → shared `service`                                |
| 3   | Auth      | Sending stale credentials on login/tenant resolve     | `anonymous: true`; use `silent: true` to suppress toasts                  |
| 4   | Enums     | Magic numbers in templates                            | `src/constants/enumCode.ts` + `labelOf`                                   |
| 5   | Menus     | Hardcoded business menu entries                       | Backend menu with `component` as a views path                             |
| 6   | Dashboard | Renaming menu paths alone                             | Sync `views` string in `src/views/home/home.vue` with derived `meta.view` |
| 7   | Trees     | Submitting `__all__` or other virtual keys            | Filter them before `getCheckedKeys` results are sent                      |
| 8   | Config    | Secrets in `VITE_*` variables                         | Public config only; secrets stay server-side                              |
| 9   | Naming    | Renaming `saveDialog.vue`/`detailDialog.vue` siblings | Follow the nearest module's convention                                    |
| 10  | Style     | Missing blank line between functions; semicolons      | Prettier + ESLint conventions                                             |

## 4. Task router

| Request                                                  | Action                                                           |
| -------------------------------------------------------- | ---------------------------------------------------------------- |
| New page / module                                        | Skill Workflow A + `references/workflows.md`                     |
| New or changed API field                                 | Skill Workflow B                                                 |
| New reference picker                                     | Skill Workflow C + `src/refer/MaterialRefer.vue`                 |
| Query / echo / tree-check / stale-response bug           | Skill Workflow D + `references/conventions.md`                   |
| Session / dynamic route / AI SSE / WebSocket / rich text | `references/runtime-chains.md`                                   |
| Code review                                              | `references/conventions.md`; report violations with line numbers |
| Final handoff                                            | `references/verification.md`                                     |

## 5. Verification gate

```bash
npm run type-check
npm run test:unit -- --run
npm run build-only
```

Do not report success unless the commands actually ran. Distinguish pre-existing failures (for example the historical `RichTextEditor.vue` TS7016 documented in `docs/development.md`) from newly introduced ones. Do not commit unless explicitly requested.

## 6. Handoff format

1. Changed files with one-line purpose.
2. Commands run and their results, including skipped/failed checks.
3. Pre-existing vs newly introduced issues.
4. Explicit statement that no commit was made.
