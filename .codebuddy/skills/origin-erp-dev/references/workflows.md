# Detailed Workflows and Prompt Templates

## Workflow A: add a business page — full checklist

1. **Types** — `src/types/<domain>/xxx.ts`
   - Query request (`page`, `pageSize`, filters as `string | null`), VO, save DTO.
   - IDs typed `string`; page result from `src/types/common.ts`.
   - Enum-backed fields typed with `EnumCodeOf<typeof XxxStatus>`.
2. **API** — `src/api/<domain>/xxx.ts`
   - `list / detail / create / update / delete` using the shared `service`.
   - Query DTOs passed as `{ params: data }` where the backend expects query strings; body DTOs passed directly.
3. **Page** — `src/views/<domain>/xxx/index.vue`
   - `<script setup lang="ts">`, `reactive` query state, `ref` for rows/loading/dialog state.
   - Columns typed `ProColumn<XxxVO>[]`; last column becomes flexible via `ProTable`'s built-in `minWidth` conversion.
   - Compose `PageHeader`/`ProPageHeader` + `Selector` + `ProToolbar` + `ProTable` + dialogs.
   - Add `requestVersion` guard, empty state, and retry path.
4. **Dialogs** — sibling `components/selector.vue`, `saveDialog.vue`, `detailDialog.vue`.
   - Save dialogs wrap `BaseSaveDialog`; selection components wrap `ReferPicker` or `ProSearch`.
5. **Reference** — `src/refer/XxxRefer.vue` when other documents select this entity.
6. **Menu** — backend record with `component` pointing to a views path (examples: `master/material`, `master/material/index`, `product/Bom/BomManagement/index`, `product/bom/bom_management/index`).
7. **Dashboard** — if needed, add the matching `views` string in `src/views/home/home.vue:35-47`; it must equal the derived `meta.view`.
8. **Tests** — `src/__tests__/xxx.spec.ts` for query params, empty state, retry, string ID passthrough.
9. **Verify** — see `verification.md`.

## Workflow B: extend an interface — detail

- Add the field to the DTO/VO and to the API wrapper only if it travels as a query parameter.
- If the field is an enum, add the constant and label in `src/constants/enumCode.ts` and reuse `labelOf` in the template.
- Update the selector form, table column, and save form together; add validation where required.
- Check whether `home.vue` summaries or `orderPresentation.ts`-style aggregates need the new field.
- Extend the matching spec instead of creating a redundant test file.

## Workflow C: add a reference picker — detail

Copy `src/refer/MaterialRefer.vue`:

- `defineModel` for the value; `fetcher` calls an existing `src/api` function and receives `pageNum/pageSize`.
- `valueKey` is the ID string; `labelKey` is the human-readable field.
- Never substitute `code` for ID. Factory codes (`FT...`) are not keys.
- Verify selection survives search, pagination, and dialog reopen; emitted value stays a string.

## Workflow D: fix query and echo — detail

- `queryData` must be `reactive`; reset `page = 1` on each new search.
- Increment a `requestVersion` before each request and discard responses whose version is stale (see `purchase_order/index.vue:72-92`).
- For `el-tree`, `await nextTick()` before `setCheckedKeys(...)`; use `getCheckedKeys(false)` plus `getHalfCheckedKeys()` and filter virtual keys such as `__all__`.
- After save, refetch the list and clear selection via the exposed `clearSelection()`.
- Confirm create, edit, delete, cancel, and retry paths in the spec.

## Test conventions

- File pattern: `src/__tests__/*.spec.ts`; support helpers in `src/__tests__/support/`.
- Vitest config merges Vite config, uses `jsdom`, excludes `e2e/**`.
- Use `describe/it/expect`; mount components with `@vue/test-utils` and locate controls by `aria-label` (see `ProPagination.spec.ts`).
- Mock with `vi.mock`, `vi.stubGlobal`, `vi.fn`. For AI SSE, construct `Response` + `ReadableStream` directly (`ai-api.spec.ts`).
- Cover session boundaries: same user ID switch, late tenant resolve, late user info, cleanup of permission/access state, late 200/401, AI stream abort (`session-request.spec.ts`, `organization-session.spec.ts`).
- Run with `npm run test:unit -- --run`.

## Prompt templates

### Scaffold a module

```text
请在 /src/views/master 下新增「设备档案」列表页，遵循 .codebuddy/skills/origin-erp-dev/SKILL.md 与 AGENTS.md：
- 类型放 src/types/master/equipment.ts，ID 用 string；
- 接口放 src/api/master/equipment.ts，走统一 service；
- 页面用 PageHeader + Selector + ProToolbar + ProTable + saveDialog；
- 状态枚举加到 constants/enumCode.ts；
- 补一个 src/__tests__/equipment.spec.ts 覆盖查询参数、空态和失败重试；
- 完成后给出改动文件清单和验证命令，不要提交。
```

### Fix a stale-response bug

```text
阅读 SKILL.md 和 references/conventions.md 后修复：采购订单列表在快速切换筛选条件时旧响应覆盖新结果。
参考 src/views/purchase/purchase_order/index.vue 的 requestVersion 写法，
只改必要的文件，并在 src/__tests__/purchase-order-workspace.spec.ts 补回归测试。
```

### Review a diff

```text
按 references/conventions.md 审查当前 git diff：
逐条检查 ID 是否为 string、请求是否走 src/api、菜单路径是否来自后端配置、
是否过滤虚拟树节点、是否保留空态与重试、是否引入调试代码。
只报告违规项和具体行号，不要修改文件。
```
