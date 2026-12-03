# Conventions and Failure Modes

Each rule below states the concrete failure that follows when it is broken. Use this file during code review and when judging generated code.

## 1. Snowflake IDs are strings

Backend Java `Long` IDs are serialized as strings (`src/types/master/factory.ts:17`, `src/types/purchase/purchaseOrder.ts:6-15`, `src/types/system/menu.ts:7`). `src/views/master/workshop/components/saveDialog.vue:32` explicitly warns that `factoryId` must not be passed through `Number()`.

- Compare with `String(row.id)`, not strict equality against a number.
- `ReferPicker` disables `code` fallback (`src/components/ReferPicker.vue:70-79`): a factory code like `FT...` is not a primary key.
- `Number()` is acceptable for quantities, enum codes, and page values (`purchase_order/index.vue:104-105`), never for IDs.
- AI conversation archiving even `JSON.stringify`s snowflake IDs into the request body (`src/api/ai/ai.ts:31-36`).

**Failure:** silent precision loss produces IDs that match no record; updates target the wrong row.

## 2. One request layer

Pages call `src/api` only. `src/utils/request.ts`:

- `axios.create({ baseURL: import.meta.env.VITE_API_URL || '/', timeout: 10000 })`.
- Request interceptor captures the session, adds `Authorization: Bearer <token>` unless `anonymous`, and registers an `AbortController` with the session aborter.
- Response interceptor checks session identity first, throws `SessionChangedError` on mismatch, passes `blob/arraybuffer` through, unwraps `code === 200`, and routes other codes to `fail()`.
- `fail()` removes the token on 401, shows `ElMessage.error` unless `silent`, and rejects. HTTP mapping: 401 expired, 403 no access, 503 unavailable, no response network error.
- Token key `smart_erp_token` in localStorage; `setToken/removeToken` advance a generation counter and abort old requests (`src/utils/auth.ts`). Cross-tab `storage` events do the same.

**Failure:** direct Axios skips session cancellation, so a slow response from the previous organization overwrites the current view or a late 401 logs out the new session.

## 3. Enums live in one file

`src/constants/enumCode.ts` provides `defineEnum()` with numeric codes, `options`, and `labelOf`. APIs exchange only codes. Use `EnumCodeOf<typeof XxxStatus>` for derived types instead of union literals repeated across pages.

**Failure:** magic numbers drift out of sync with labels and backend codes.

## 4. Menus and permissions come from the backend

- `src/router/gurad.ts` loads the session, calls `permissionStore.menuLoad()` → `getCurrentUserMenu()`, generates routes, installs them, and `replace`s to rematch.
- `src/router/routes.ts:78-116` resolves `component` via `import.meta.glob('../views/**/*.vue')`, trying the raw path, `/index`, snake_case, kebab-case, legacy `quary→query`, and the `home/dashboard` special case.
- A missing component renders a "页面组件未找到" notice, not a blank page.
- `src/router/dynamicRegistry.ts` deduplicates by route name and mounts dynamic routes under `BasicLayout`.
- `src/layout/components/sidebar.vue` filters `visible !== 0` and pins the workspace; `sidebarItems.vue` renders recursively.
- The frontend guard only enforces `businessAvailable=false`. Actual operation permissions are enforced server-side.

**Failure:** a frontend-hardcoded menu appears for unauthorized users; a wrong `component` path yields an empty page; changing a menu path without updating `home.vue`'s `views` string silently removes dashboard shortcuts (`meta.view` is derived from the resolved view path, `routes.ts:115,133,146`).

## 5. Request state and echo

- Keep query state in `reactive` and reset `page` to `1` on every new search.
- Guard late responses with `requestVersion` or a current-selection check.
- For `el-tree`, `await nextTick()` before `setCheckedKeys(...)`.
- Filter virtual parent keys such as `__all__` from checked/half-checked keys before submitting them.
- After create/edit/delete, refresh the list and call `tableRef.clearSelection()` to keep external selection state consistent.

**Failure:** stale responses overwrite fresh results; tree echoes are lost; backend rejects unknown virtual IDs.

## 6. Streaming, sockets, and untrusted HTML

- AI chat uses `fetch('/ai/assistant/chat/stream')` with `Accept: text/event-stream` and a Bearer header. `src/api/ai/ai.ts:53-201` parses `data:` lines, tolerates CRLF/chunking/UTF-8, and handles `[DONE]`, `ERROR`, and `ACTION`. Bind abort to the session. Do not replace it with `EventSource` or axios JSON.
- `src/utils/websocket.ts` keeps a singleton connection to `/ws/notification?token=<JWT>`, backs off 1s→30s, reconnects on network/visibility changes, and refuses late messages from an old token. Gateways must forward Upgrade headers.
- Render HTML through `src/utils/sanitizeHtml.ts` (DOMPurify allowlist). AI Markdown rendering disables raw HTML and images and sanitizes again (`renderAiMarkdown.ts`).
- `RichTextEditor.vue` uses `defineModel<string>` with wangeditor.

**Failure:** SSE breaks on chunk boundaries; WebSocket duplicates notifications across sessions; XSS reaches the DOM through rich text or AI output.

## 7. Environment and file hygiene

- `env.d.ts` only references `vite/client`; `VITE_API_URL` / `VITE_WS_URL` have no custom type declarations.
- `VITE_` variables are embedded in the browser bundle — public configuration only.
- Naming is inconsistent by design (`save.vue` / `saveDialog.vue`, `detail.vue` / `detailDialog.vue`). Copy the sibling convention.
- Some legacy pages contain `console.log` TODO diagnostics (`src/views/master/factory/index.vue:36-37`); do not propagate them.
- Prettier + ESLint run on commit via husky → lint-staged. Two adjacent functions need a blank line; the ESLint message is in Chinese.
