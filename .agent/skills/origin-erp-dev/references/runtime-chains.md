# Runtime Chains

Read this file before touching session, routing, notifications, AI chat, or rich text.

## Tenant session and login

```text
GET /auth/tenant/context   anonymous; single/multi; single returns default organization
POST /auth/tenant/resolve  anonymous; verifies tenantCode; returns code + name only
POST /auth/login           tenantCode + username + password -> token
GET /auth/tenant/session   JWT; organization, identity, businessAvailable
```

- single mode may omit the organization code; multi mode requires a valid one. Currently `businessAvailable=false` in multi.
- The backend expresses invalid login as 401, disabled/conflict as 403, and unavailable business as 503.
- No public tenant directory and no database parameters are exposed to the client.
- `src/stores/user.ts:53-67` loads the session; `businessAvailable=false` clears menus and returns to the workspace.
- Session switch clears user, permission, dynamic routes, visit history, notifications, chat, and WebSocket (`src/stores/user.ts:36-50`).

## Dynamic menu and route registration

```text
read mode -> resolve tenant -> login -> tenant session
   business open:     user info + menus -> generateRoutes -> installDynamicRoutes -> router.replace
   business closed:   organization home + status notice
```

- `src/router/gurad.ts` (spelled `gurad`) runs the guard; `afterEach` records system activity and navigation history.
- `src/router/routes.ts` holds static routes: `/login`, `/` under `BasicLayout` with `home/profile/message/notification/*`, and a catch-all 404. Messages and notifications are static, not menu-driven.
- Component path candidates are tried in order: raw path, `/index`, snake_case, kebab-case, legacy `quary→query`, `home/dashboard` special case. Missing components render a hint page.
- `meta: { title: menu.title, view: page?.view }`; `meta.view` is derived from the resolved views path, not from menu data.
- `src/router/dynamicRegistry.ts` mounts routes under `BasicLayout` and deduplicates by route name.
- `src/stores/permission.ts:12-17` calls `getCurrentUserMenu()`.

## REST request layer

See `conventions.md` for rules. Implementation: `src/utils/request.ts` and `src/utils/auth.ts`. Key points: session capture before request, session check after response, `AbortController` registered per session, 401 token removal, `ElMessage.error` unless `silent`, and blob/arraybuffer passthrough.

## AI streaming (SSE)

- Endpoint: `fetch('/ai/assistant/chat/stream')`, headers `Accept: text/event-stream` and `Authorization: Bearer <token>`.
- Home: `src/api/ai/ai.ts:53-201`.
- Parser handles `data:` lines, CRLF, chunk boundaries, UTF-8, and terminal markers `[DONE]`, `ERROR`, `ACTION`.
- Abort is bound to the session so a tenant switch stops an old stream.
- Action tokens carry business parameters on the server; the frontend only submits the user's confirmation.
- Tests construct `Response` + `ReadableStream` manually (`src/__tests__/ai-api.spec.ts`).
- Do not convert to `EventSource` or a normal axios JSON call.

## WebSocket notifications

```text
enter business-open BasicLayout
  REST: unread count + latest 6 notifications
  WS:   /ws/notification?token=<JWT>
          -> NotificationItem -> Pinia dedupe + insert + increment unread
          -> header badge + merged realtime toast
```

- `src/utils/websocket.ts:77-152`: singleton, token in query string, 1s→30s backoff, reconnect on network recovery/visibility, disconnect on logout/switch, reject late callbacks from old tokens.
- `src/utils/socketUrl.ts`: `http→ws`, `https→wss`; `VITE_WS_URL` overrides the default `/ws/notification`.
- `src/stores/notification.ts` owns recent list, unread count, dedupe, and read actions.
- Pages: `/notification/list` (filters + pagination), `/notification/detail/:id` (direct link supported).
- REST endpoints: `GET /sys/notification/unread/count`, `PUT /sys/notification/{id}/readed`, `PUT /sys/notification/all/readed`.
- One production release may create many notifications; they are stored individually and deduplicated by ID, while toasts are merged by time window. Merging toasts does not discard notifications.
- Gateway must forward Upgrade/Connection headers; SPA must fall back to `index.html` for deep links.

## AI Markdown and rich text

- `src/components/RichTextEditor.vue` uses wangeditor with `defineModel<string>`.
- `src/utils/sanitizeHtml.ts:3-29` applies a DOMPurify allowlist to HTML before rendering.
- `src/utils/renderAiMarkdown.ts:4-37` configures markdown-it with raw HTML and images disabled, then sanitizes again.
- Never render user or model HTML directly with `v-html`.
