# TWD Project Patterns

## Project Configuration

- **Framework**: VanJS (`vanjs-core`) + Vite, no VanJS Vite plugin
- **Vite base path**: /
- **Dev server port**: 5173
- **App URL**: http://localhost:5173
- **Dev command**: npm run dev
- **Default branch**: main
- **Entry point**: src/main.ts
- **Public folder**: public
- **Type-check command**: npm run type-check
- **Test lint**: npm run lint:twd
- **Closing run**: full suite

### Runner Commands

twd-cli drives its own headless browser and starts the app with `npm run dev:ci -- --strictPort` (`webServer` in `twd.config.json`). A dev server that is already up is used and left running.

```bash
# Run all tests
npm run test:ci

# Run specific tests by name (matches "suite > test", case-insensitive; repeatable)
npx twd-cli run --test "should display the todo list"
npx twd-cli run --test "should create" --test "should delete"

# Only the tests this branch added or changed
npx twd-cli run --changed-since origin/main

# Record a run to video (one clip per matched test, needs ffmpeg)
npx twd-cli run --record --test "should display the todo list"

# Lint TWD tests, applying the safe fixes (no dev server needed)
npx twd-lint --fix
```

Every run writes `.twd/report/`: `run.json` (the result), `summary.md` and `index.html`. The folder is replaced on each run.

## Standard Imports

```typescript
import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach, afterEach } from "twd-js/runner";
```

Tests live in `src/twd-tests/*.twd.test.ts`, with JSON mocks in `src/twd-tests/mocks/`.

## Queries

VanJS renders plain DOM elements, with no Shadow DOM. Use `screenDom`.

## Visit Paths

```typescript
await twd.visit("/");
await twd.visit("/todos");
```

VanJS has no router. `src/router.ts` is a small History API router that listens to `popstate`, which `twd.visit()` dispatches, so `twd.visit()` works. Every navigation, even to the same path, creates the view again: the Home counter starts at 0 and the Todos view loads the list again. No state reset is needed between tests.

## Standard beforeEach / afterEach

```typescript
beforeEach(() => {
  twd.clearRequestMockRules();
});

afterEach(() => {
  twd.clearRequestMockRules();
});
```

Mock `GET /api/todos` with the new list before an action that creates or deletes a todo: after a create or a delete, the view loads the list again. Completing or reopening a todo (`PATCH /api/todos/:id`) does not: the view uses the response.

## API Service Types

Service/API types are located in: `src/api/`

Read files in this folder to understand endpoint URLs and response shapes when writing mock data.

## Contract Validation

`twd.config.json` validates mocks under `/api` against `contracts/todos-3.0.json` in strict `error` mode: a mock response that does not match the spec fails the run.
