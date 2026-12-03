# Project Map

Use this map to locate the right file before editing. All paths are relative to the repository root; `@` resolves to `src/` (`vite.config.ts`).

## Directory responsibilities

| Directory          | Responsibility                                                          | Representative files                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/api/`         | Per-domain HTTP wrappers. Pages never call Axios directly.              | `purchase/purchaseOrder.ts`, `system/menu.ts`, `ai/ai.ts`                                                                                                              |
| `src/views/`       | Business pages grouped by domain.                                       | `home/home.vue`, `system/role/assignDialog.vue`, `purchase/purchase_order/index.vue`, `master/factory/index.vue`                                                       |
| `src/types/`       | DTO / VO / query parameters mirroring `api/`.                           | `common.ts`, `purchase/purchaseOrder.ts`, `system/permission.ts`                                                                                                       |
| `src/stores/`      | Pinia stores.                                                           | `user.ts`, `permission.ts`, `app.ts`, `organization.ts`, `notification.ts`, `chat.ts`                                                                                  |
| `src/router/`      | Static routes, menu parsing, guard, dynamic registration.               | `routes.ts`, `gurad.ts` (spelling is intentional), `dynamicRegistry.ts`                                                                                                |
| `src/components/`  | Shared page/table/toolbar/dialog/rich-text components.                  | `ProPageHeader.vue`, `ProTable.vue`, `ProSearch.vue`, `ProPagination.vue`, `ReferPicker.vue`, `BaseSaveDialog.vue`, `BusinessDocumentDialog.vue`, `RichTextEditor.vue` |
| `src/refer/`       | Business reference pickers wrapping `ReferPicker`.                      | `MaterialRefer.vue`, `FactoryRefer.vue`, `SupplierRefer.vue`, `PurchaseDemandRefer.vue`                                                                                |
| `src/composables/` | Reusable composition logic.                                             | `useFormat.ts`, `useTemplateVariables.ts`, `useTrigger.ts`                                                                                                             |
| `src/constants/`   | Enum codes and label mappings.                                          | `enumCode.ts`                                                                                                                                                          |
| `src/utils/`       | Request, auth, WebSocket, SSE helpers, storage, sanitization.           | `request.ts`, `auth.ts`, `websocket.ts`, `socketUrl.ts`, `sanitizeHtml.ts`, `renderAiMarkdown.ts`                                                                      |
| `src/styles/`      | Global styles and theme variables.                                      | `index.css`                                                                                                                                                            |
| `src/layout/`      | Workspace shell, header, sidebar, breadcrumb, notification popover.     | `BasicLayout.vue`, `components/sidebar.vue`, `components/header.vue`                                                                                                   |
| `src/__tests__/`   | Unit and behavior regression specs (20 files plus `support/imMock.ts`). | `ProPagination.spec.ts`, `purchase-order-workspace.spec.ts`, `session-request.spec.ts`                                                                                 |
| `public/`          | Static assets and brand icons.                                          | SVG/ICO/PNG assets                                                                                                                                                     |
| `docs/`            | Integration and deployment reference.                                   | `development.md`                                                                                                                                                       |

`src/main.ts:11-20` installs Pinia, router, Element Plus, icons, and global styles.

## Component contracts

| Component                | Props                                                                                                                                      | Emits / expose / slots                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `ProPageHeader`          | `title, description, summary, cards, modelValue, filterStyle`                                                                              | `update:modelValue/change`; slots `actions/overview/search/toolbar`                                     |
| `ProTable` (generic `T`) | `data, columns, total, page, pageSize, pageSizes, showSelection, label, loading`                                                           | `update:page/update:pageSize/selectionChange/rowDblclick`; exposes `clearSelection()`; per-column slots |
| `ProSearch`              | No explicit props                                                                                                                          | `search/reset`; default slot for form items                                                             |
| `ProPagination`          | `total, page, pageSize, pageSizes`                                                                                                         | `update:page/update:pageSize`                                                                           |
| `ProToolbar`             | `showAdd/showEdit/showDelete/showStatus/showImport/showExport/showRefresh`                                                                 | `add/edit/delete/status/import/export/refresh`                                                          |
| `ReferPicker`            | `modelValue, displayText, title, placeholder, columns, fetcher, valueKey, labelKey, searchField, searchPlaceholder, extraParams, disabled` | `update:modelValue/change`; `fetcher` receives `pageNum/pageSize`                                       |
| `BaseSaveDialog`         | `visible, title, width, loading`                                                                                                           | `cancel/submit`; default slot + `footer` slot                                                           |
| `PageHeader`             | `title, description, summary`                                                                                                              | Compatibility wrapper for `ProPageHeader`; forwards `search/toolbar` slots                              |

## Typical page shapes

**Basic-data list** (`src/views/master/factory/index.vue`):

- `PageHeader + Selector + ProToolbar + ProTable + SaveDialog/DetailDialog`.
- Query state: `reactive<FactoryListRequest>`; columns: `ProColumn<FactoryVO>[]`.
- Selected IDs read as `String(rows[0].id)`; `tableRef.clearSelection()` after operations.
- Sibling files: `selector.vue`, `saveDialog.vue`, `detailDialog.vue`.

**Order workspace** (`src/views/purchase/purchase_order/index.vue`):

- `ProPageHeader(cards, segmented) + Selector + ProToolbar + ProTable + SaveDialog/DetailDialog`.
- `requestVersion` guards late responses; failure retry; empty state; batch workflow actions.
- Status labels from `PurchaseOrderStatus`; amounts/dates via `useFormat`.
- Presentation helpers live in `orderPresentation.ts`.

## Type definitions

- `src/types/common.ts:8-16` defines `PageResult` (`records/total/size/current/pages`). Prefer it over the duplicate in `src/types/api.ts`.
- `src/types/api.ts:1-5` declares `ApiResponse.message`, but the request layer actually reads `result.msg`. Follow the runtime behavior.
- `src/constants/enumCode.ts:5-22` defines `EnumCode = number` and `defineEnum()` returning `{ constants, options, labelOf }`. Business types derive `EnumCodeOf<typeof XxxStatus>`.

## Configuration files

- `vite.config.ts`: `@` alias, Vue plugin, devtools plugin.
- `vitest.config.ts`: merges Vite config, `environment: 'jsdom'`, excludes `e2e/**`.
- `.prettierrc.json`: no semicolons, single quotes, `printWidth: 120`, 2 spaces, trailing commas, LF.
- `eslint.config.ts`: Vue essential + vue-ts recommended + Vitest recommended; custom blank-line-between-functions rule.
- `.oxlintrc.json`, `.editorconfig`, `.husky/pre-commit`, `package.json` `lint-staged`.
- Root `.env.development` sets `VITE_API_URL=http://localhost:8080`; `.env.production` contains commented examples only. Empty `src/.env.*` files are inert.
