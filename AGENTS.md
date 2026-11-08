# FrameRelay agent guide

## Sources and scope
Read `docs/MVP-Requirements.md` and `docs/Technology-Stack.md` before feature work. Execute setup within `docs/Development-Setup-Plan.md`; do not expand it into the full MVP. `design/` contains optional reference assets, not product requirements.

## Architecture
Next.js App Router, strict TypeScript, pnpm, Tailwind/shadcn. Keep Drizzle/pg, Better Auth and secrets server-only. TanStack Query owns client data. Matrix uses AG Grid Community; realtime uses HTTP + SSE + PostgreSQL LISTEN/NOTIFY. Do not add cloud services, another ORM, backend, transport or out-of-scope features.

`src/app` contains routes/entry points; `src/components/ui` reusable UI; `src/components/layout` shell; `src/features` feature modules when needed; `src/server` database/auth/services/realtime; `src/lib` safe shared helpers. Validate and authorize every server operation. Business permissions and frame conventions remain open in `docs/decisions.md`.

## Ownership and delegation
Lead owns package manifests, lockfile, shared config and migration ordering. Assign one writer per file. Delegate only independent tasks with explicit file scope and acceptance criteria; use the native collaboration runtime, not Markdown files as agent registration. See `docs/agents/README.md` and `docs/agents/task-template.md`.

## Design and checks
Read `docs/backend.md`, `docs/realtime.md` and `docs/testing.md` for their corresponding tasks. Use `docs/design-system.md` before UI work and load only relevant installed skills from `docs/skills.md`. Local assets only at runtime. Check keyboard, narrow view, zoom, long labels and loading/empty/error. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` for relevant foundation changes. Database integration tests use a separate test database. Never claim unrun checks passed.

## Handoff
Report changed files, checks and results, unresolved issues and next dependencies. Secrets and local `.env` never enter Git. Requirements override skill examples. Do not implement domain schema/auth workflows before their dedicated tasks and decisions.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
