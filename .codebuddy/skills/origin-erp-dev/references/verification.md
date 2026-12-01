# Verification and Handoff

## Commands

Run from the repository root:

```bash
npm ci                        # when dependencies changed
npm run dev                   # local dev; needs backend at VITE_API_URL
npm run test:unit -- --run    # all Vitest specs once
npm run type-check            # vue-tsc --build
npm run build-only            # vite build
npm run build                 # type-check + build-only in parallel
npm run lint                  # oxlint --fix then eslint --fix (mutates files)
npm run format                # prettier --write . (mutates files)
```

## Pre-commit pipeline

- `.husky/pre-commit` runs `npm run precommit` → `lint-staged`.
- `lint-staged` applies `eslint --fix --cache` + `prettier --write` to JS/TS/Vue and `prettier --write` to JSON/CSS/SCSS/HTML/MD/YAML.
- Prettier settings: no semicolons, single quotes, 120 columns, 2 spaces, trailing commas, LF.
- ESLint adds a Chinese-language rule requiring a blank line between adjacent functions; a large block of generated functions commonly triggers it.

## Manual checks

- [ ] Query, empty state, and failed-request retry all exercised.
- [ ] Create/edit/delete refresh the list and clear selection.
- [ ] Layout holds at 960 / 1024 / 1280 / 1440 / 1920 widths; light and dark themes.
- [ ] Long organization name, long username, and multiple visit records do not break the header.
- [ ] No `__all__`, `console.log`, or temporary mock data in the diff.
- [ ] String IDs remain strings through request and response.
- [ ] No stale data from a previous organization after a session switch.
- [ ] Deep link such as `/notification/detail/:id` works with SPA fallback in deployment.

## Known historical issue

`docs/development.md` records that under the dependency set at 2026-11-03, `type-check` reported TS7016 in the untouched `RichTextEditor.vue` for `@wangeditor/editor-for-vue` type exports, while `build-only` passed. When this appears:

1. Check whether the failure file is in the current diff. If not, report it as pre-existing rather than patching unrelated editor code.
2. Still run `build-only` and the relevant specs so the change itself is verified.
3. Mention the result honestly in the handoff summary; a passing production build does not replace type checking.

## Handoff summary format

When finishing a task, report:

1. Changed files with one-line purpose each.
2. Verification commands actually run and their results (including skipped/failed checks).
3. Any pre-existing problems distinguished from newly introduced ones.
4. Confirmation that no commit was made unless explicitly requested.
