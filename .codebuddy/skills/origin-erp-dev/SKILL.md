---
name: origin-erp-dev
description: This skill should be used for any code change, review, scaffolding, or bug fix in the ORIGIN ERP Web client repository (Vue 3 + TypeScript + Vite + Element Plus + Pinia). It supplies project-specific invariants, dynamic-menu and session contracts, page/API/type patterns, and verification commands. Trigger on tasks involving this repository's views, APIs, types, permissions, menus, tokens, AI streaming, WebSocket notifications, or snowflake ID handling.
---

# Origin ERP Web Client Development

## Overview

Apply repository-specific conventions when modifying the ORIGIN ERP Web client. The project is a Vue 3 SPA that receives its menus from the backend, registers routes dynamically, and enforces permissions on the server. Generic frontend habits (hardcoded menus, numeric IDs, direct `axios` calls) break its multi-organization isolation. Read the core invariants before editing any file.

## Workflow Decision Tree

| Requested work                                      | Follow                                                                         |
| --------------------------------------------------- | ------------------------------------------------------------------------------ |
| New list/detail page, new module                    | [Workflow A: add a business page](#workflow-a-add-a-business-page)             |
| New or changed API field / DTO                      | [Workflow B: extend an interface](#workflow-b-extend-an-interface)             |
| New reference picker for a business entity          | [Workflow C: add a reference picker](#workflow-c-add-a-reference-picker)       |
| Query, echo, tree-check, or stale-response bug      | [Workflow D: fix query and echo issues](#workflow-d-fix-query-and-echo-issues) |
| Dashboard, notification, AI chat, or session change | Read `references/runtime-chains.md` first                                      |
| Code review or final check                          | [Verification](#verification)                                                  |

## Core Invariants

Never violate these rules. Each carries a concrete failure mode in `references/conventions.md`.

1. Treat every backend ID as `string`. Compare with `String(id)`. Never call `Number(id)` on an ID; reserve `Number()` for quantities, enum codes, and pagination.
2. Call APIs only through `src/api/<domain>/*.ts`. The shared `service` in `src/utils/request.ts` attaches the Bearer token, unwraps `code === 200`, reads the error message from `msg`, clears the session on 401, and cancels stale requests on session switch.
3. Pass `anonymous: true` for login and tenant resolve; pass `silent: true` when an error must not raise a toast.
4. Store enum text and labels in `src/constants/enumCode.ts` (`defineEnum()`); send only numeric codes over the wire.
5. Obtain menu entries from the backend. Configure `path`, `name`, `component` (a views path, not a URL), `visible`, and `permissionCode` server-side. Do not hardcode business menus in the frontend.
6. Keep `meta.view` strings in `src/views/home/home.vue` in sync with the view path derived in `src/router/routes.ts`; otherwise dashboard shortcuts disappear silently.
7. Filter virtual tree keys such as `__all__` before submitting checkbox values.
8. Keep `VITE_` variables public-only; they are embedded in the browser bundle.
9. Follow the file naming of the nearest sibling (`save.vue` vs `saveDialog.vue`, `detail.vue` vs `detailDialog.vue`, `selector.vue`). Do not normalize it.
10. Keep one blank line between adjacent functions and follow `.prettierrc.json` (no semicolons, single quotes, 120 columns, 2 spaces, trailing commas, LF).

## Workflow A: Add a Business Page

1. Define query parameters, VO, and save DTO in `src/types/<domain>/xxx.ts`. Type all IDs as `string`; reuse `PageResult` from `src/types/common.ts`.
2. Wrap `list / detail / create / update / delete` in `src/api/<domain>/xxx.ts` using the shared `service`. Do not create a new Axios instance.
3. Build `src/views/<domain>/xxx/index.vue` plus sibling `components/`. Compose `PageHeader` (or `ProPageHeader`), `Selector` wrapping `ProSearch`, `ProToolbar`, `ProTable`, and `saveDialog.vue` / `detailDialog.vue`. Copy `src/views/master/factory/index.vue` for basic data or `src/views/purchase/purchase_order/index.vue` for order-style pages with `requestVersion`, retry, empty state, and batch transitions.
4. Add a `src/refer/XxxRefer.vue` wrapper around `ReferPicker` when the entity is referenced from other documents. Pass IDs as `valueKey`; never fall back to `code` as a primary key.
5. Configure the backend menu `component` as a views path such as `master/material/index` or `product/Bom/BomManagement/index`. Add the matching `views` string to `src/views/home/home.vue` if a dashboard shortcut is needed.
6. Add `src/__tests__/xxx.spec.ts` covering query parameters, empty state, failure retry, and string ID passthrough.
7. Run the verification commands. Do not commit unless explicitly asked.

See `references/workflows.md` for a full file checklist, component contracts, and prompt templates.

## Workflow B: Extend an Interface

1. Update the DTO/VO in `src/types/<domain>/*.ts` and the API wrapper if the field travels as a query parameter.
2. Add a new enum in `src/constants/enumCode.ts` when the field is a code; never scatter magic numbers in the page.
3. Update display and save logic in the page, including empty-state rendering and form validation.
4. Extend the affected spec under `src/__tests__/`.

## Workflow C: Add a Reference Picker

1. Copy the structure of `src/refer/MaterialRefer.vue`.
2. Use `defineModel` for the selected value and an existing `src/api` function as `fetcher` (receives `pageNum/pageSize`).
3. Set `valueKey` to the ID string. Do not substitute the business `code` (for example factory codes like `FT...`) for the ID.
4. Verify selection survives search and pagination, and that the emitted value remains a string.

## Workflow D: Fix Query and Echo Issues

1. Confirm `queryData` is a `reactive` object and page number resets to `1` on a new search.
2. Guard against late responses with `requestVersion` or a current-selection comparison, following `purchase_order/index.vue`.
3. For tree echoes, `await nextTick()` before `setCheckedKeys(...)`; strip virtual keys from submitted values.
4. Confirm the query, empty-data, and failed-request paths are each handled.
5. Add a regression test in `src/__tests__/`.

## Verification

```bash
npm run type-check                # vue-tsc --build
npm run test:unit -- --run        # all Vitest specs
npm run build-only                # vite build
npm run lint                      # optional: oxlint + eslint --fix
```

Before reporting completion, confirm:

- Query, empty state, and retry paths all work.
- Create/edit/delete refresh the list and clear selection (`tableRef.clearSelection()`).
- Layout holds at 960 / 1280 / 1920 widths, in light and dark themes.
- No `__all__`, `console.log`, or temporary mock data remains in the diff.
- No stale data from a previous organization survives a session switch.

Read `references/verification.md` for the known historical `type-check` failure in `RichTextEditor.vue` and how to judge whether it is pre-existing.

## Bundled References

Load these only when the corresponding detail is needed; keep `SKILL.md` lean.

| File                           | Load when                                                                                |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| `references/project-map.md`    | Locating a file, learning directory responsibilities, or checking component props/emits. |
| `references/conventions.md`    | Reviewing a diff for invariant violations or high-frequency pitfalls.                    |
| `references/workflows.md`      | Scaffolding a page, writing specs, or drafting an AI prompt.                             |
| `references/runtime-chains.md` | Touching session/login, dynamic routes, AI SSE, WebSocket, or rich text.                 |
| `references/verification.md`   | Running checks, interpreting failures, or preparing a handoff summary.                   |
