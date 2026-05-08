# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository purpose

Teaching playground for the "Build with AI" course — demonstrating spec-driven development with OpenSpec and reusable Agent Skills across multiple AI tools. The repo contains two distinct codebases that do **not** share tooling:

1. **Root** (`/`, `src/`) — Node.js skill examples + OpenSpec workflow scaffolding. Uses ESLint v9 flat config + Jest.
2. **`apps/web/`** — Self-contained React + Vite + TypeScript app (Vehicle Management MVP) with its own `package.json`, lockfile, lint, and test config. Built end-to-end via OpenSpec change `add-vehicle-mgmt-system` (now archived).

When working in `apps/web/`, do not assume root-level configs apply — they don't. Always `cd apps/web` before running commands there.

## Common commands

### Root-level

```bash
npm run lint          # ESLint (flat config in eslint.config.js)
npm run lint:fix
npm test              # Jest with --experimental-vm-modules (ESM)
npm run test:watch
```

`src/skills/echo.js` is **intentionally non-lintable** — it contains 7+ ESLint violations as teaching material. Do not "fix" the violations; they exist on purpose. Only the bottom `echo()` export is the real skill code.

### apps/web

```bash
cd apps/web
npm run dev           # Vite dev server on :5173 (auto-loads MSW mock API)
npm run build         # tsc -b && vite build
npm run preview       # Preview prod bundle (no MSW unless VITE_USE_MOCK=true)
npm run test          # Vitest run
npm run test:watch
npx tsc --noEmit      # Type-check only
```

Single test: `npx vitest run src/test/<file>.test.ts` (or `.tsx`).

### Pre-commit hook

`.husky/pre-commit` runs **root** `npm run lint` and `npm test` in parallel and prints both outputs. It does NOT touch `apps/web/` — that project's lint/tests must be run manually before pushing changes that affect it.

## Architecture: OpenSpec workflow

`openspec/` is the source of truth for "what the system does" and "what we plan to change."

```
openspec/
├── config.yaml                          # schema: spec-driven
├── specs/<capability>/spec.md           # CURRENT state (truth)
└── changes/
    ├── <change-name>/                   # IN-PROGRESS proposals
    │   ├── proposal.md   (why)
    │   ├── design.md     (how)
    │   ├── specs/<capability>/spec.md   (delta: ADDED/MODIFIED/REMOVED)
    │   └── tasks.md      (checklist)
    └── archive/YYYY-MM-DD-<name>/       # COMPLETED changes (history)
```

**Lifecycle commands** (CLI is `openspec`):
- `openspec new change <name>` — scaffold a change
- `openspec status --change <name> [--json]` — see artifact progress
- `openspec instructions <artifact> --change <name> --json` — get rules/template for the next artifact
- `openspec validate <name>` — check structural validity
- `openspec archive <name> --yes` — apply deltas into `specs/`, move change folder into `archive/` with date prefix. Requires all `tasks.md` checkboxes to be `[x]`.

Skills wrap these into higher-level flows (see below). When a user types `/opsx-propose`, `/opsx-apply`, `/opsx-archive` etc., these correspond to skill invocations — prefer using the skill over raw CLI when available.

**Spec delta rules** (these matter — silent failures otherwise):
- Scenarios MUST use exactly four hashtags: `#### Scenario:`. Three hashtags or bullets fail silently at archive time.
- `MODIFIED Requirements` MUST include the FULL updated requirement (header + all scenarios), not just the changed parts.
- After archiving, the new `specs/<cap>/spec.md` will have `Purpose: TBD - update Purpose after archive` at the top — that's the only manual follow-up.

## Architecture: Agent Skills (multi-tool mirroring)

The same skill definitions are mirrored under multiple agent-specific directories so different AI tools can pick them up:

```
.agent/skills/      .claude/skills/      .codex/skills/
.cursor/skills/     .factory/skills/     .gemini/skills/
.github/skills/     .opencode/skills/
```

Each contains the same `<skill>/SKILL.md` files. When **adding or modifying a skill**, update all mirrors to keep tools in sync — there is no single canonical copy.

Skill categories present:
- `git-smart-commit`, `git-pr-description`, `git-branch-name` — git automation
- `gen-test-cases` — generates test cases from selected code
- `openspec-*` (and `opsx*` short forms) — wrap the OpenSpec CLI; this is how end users drive the workflow

`.claude/commands/opsx-*.md` are slash-command entry points that map `/opsx-*` to the corresponding skills.

## Architecture: apps/web (Vehicle Management MVP)

Stack: React 18 + TypeScript + Vite + Tailwind v3 + shadcn/ui (manual copy, not via CLI) + Magic UI + TanStack Query + Zustand + react-hook-form + zod + recharts + MSW v2.

```
apps/web/src/
├── main.tsx                  # enableMocking() awaits MSW worker before mounting React
├── App.tsx                   # QueryClientProvider + RouterProvider + Toaster
├── router.tsx                # createBrowserRouter; ProtectedRoute → AppLayout → pages; RoleGuard wraps /employees
├── components/
│   ├── ProtectedRoute.tsx    # no user → /login?redirect=...
│   ├── RoleGuard.tsx         # role mismatch → /403
│   ├── ui/                   # shadcn components (hand-copied; components.json describes config but CLI not used)
│   ├── vehicles/             # VehicleFormDialog, DeleteVehicleDialog
│   └── employees/            # EmployeeFormDialog, DeleteEmployeeDialog
├── layouts/AppLayout.tsx     # navbar + sidebar; nav items filtered by user.role
├── pages/                    # LoginPage, DashboardPage, VehiclesPage, EmployeesPage, ForbiddenPage, NotFoundPage
├── stores/auth.ts            # Zustand + persist (localStorage key: vms-auth)
├── lib/
│   ├── api.ts                # axios instance; request interceptor injects Bearer token; response 401 → clearSession() + redirect
│   ├── queryClient.ts        # staleTime 30s, retry 1
│   └── labels.ts             # Chinese labels for vehicle status/type + Badge variant mapping
├── schemas/index.ts          # zod schemas (shared between RHF and MSW handlers — single source of truth)
├── types/index.ts            # Domain types (User, Vehicle, Employee, etc.)
├── mocks/
│   ├── browser.ts            # setupWorker for dev
│   ├── server.ts             # setupServer for vitest
│   ├── db.ts                 # In-memory store + resetDb()
│   ├── seed.ts               # 10 vehicles + 5 employees
│   ├── token.ts              # base64-encoded mock JWT-like tokens (not real JWT)
│   ├── auth.ts               # authenticate(headers, requiredRole?) helper used by all handlers
│   └── handlers/             # auth, vehicles, employees, dashboard, _reset (debug)
└── test/
    ├── setup.ts              # MSW node server + ResizeObserver/matchMedia jsdom polyfills
    └── *.test.{ts,tsx}
```

**Key invariants to preserve:**
- `schemas/index.ts` is consumed by **both** `react-hook-form` resolvers and MSW handlers' `safeParse`. Don't fork validation between front and mock back.
- Auth runs at three layers: **route** (`ProtectedRoute`/`RoleGuard`), **API client** (`api.ts` 401 interceptor), and **mock handler** (`authenticate()` in every protected handler). All three must agree.
- Deleting an employee in `mocks/handlers/employees.ts` cascades to `db.vehicles` and sets `assignedEmployeeId = null`. Tests and the `DeleteEmployeeDialog` warning depend on this — don't change one side in isolation.
- MSW only starts in dev mode unless `VITE_USE_MOCK=true` is set at build time. `npm run preview` of a default build will hit real network and 404.
- Demo accounts are hardcoded in `mocks/seed.ts` + `mocks/db.ts` passwords map: `admin/admin123`, `user/user123`. Display them in the login page hint card.

**MSW worker location:** `apps/web/public/mockServiceWorker.js` is generated by `npx msw init public/ --save` and committed. If you upgrade MSW, regenerate it.

## OpenSpec history (for context)

`openspec/specs/` currently contains 5 capabilities (auth, dashboard, vehicle-management, employee-management, mock-api), all created by archiving change `add-vehicle-mgmt-system` on 2026-05-08. Future feature work in `apps/web/` should be modeled as new OpenSpec changes that produce `MODIFIED` deltas against these specs rather than ad-hoc edits.
