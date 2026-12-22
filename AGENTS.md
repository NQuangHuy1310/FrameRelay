# FrameRelay Agent Guide

Read this entire document before architectural advice, code changes, or commands. User instructions and higher-priority runtime instructions take precedence.

## Core philosophy

Readability and order over speed and complex interconnections. Prefer simple, explicit code with one clear responsibility per module. Apply SOLID and DRY where they reduce real complexity; avoid speculative abstractions, generic service frameworks, and premature optimization.

Keep handwritten functions/components within 50 non-empty lines where practical. Split by responsibility as they grow; never compress JSX or multiple statements onto one line to satisfy a count. Generated UI/schema/migration files may retain their generator's structure. Do not introduce interfaces, classes, or files solely to satisfy a pattern.

## Language

- Chat, explanations, project documentation, plans, and human-readable commit subjects/bodies: Vietnamese.
- This AGENTS.md, source identifiers, filenames, comments, and JSDoc: English. Keep technical identifiers and paths in English inside Vietnamese prose.
- Product-facing strings may be Vietnamese. Translate legacy Vietnamese source comments when editing them; do not translate UI copy into English.
- Conventional Commit prefixes stay English, for example `refactor: tổ chức mã nguồn theo feature`.
- Preserve upstream/generated agent instructions and third-party skill content unless an explicit compatibility adjustment is needed.

## Read before work

Read [architecture](docs/ARCHITECTURE.md) and [roadmap](docs/ROADMAP.md) before substantial changes. Read the relevant [MVP requirements](docs/product/mvp-requirements.md), [technology stack](docs/engineering/technology-stack.md), and [decisions](docs/decisions.md) before feature work. Setup is complete; the [setup plan](docs/archive/setup/Development-Setup-Plan.md) and [setup report](docs/archive/setup/setup-report.md) are historical records, not an instruction to repeat setup.

Use the corresponding [design system](docs/engineering/design-system.md), [backend guide](docs/engineering/backend.md), [realtime contract](docs/engineering/realtime.md), and [testing guide](docs/engineering/testing.md). Assets in design/ are optional references. Check the actual code when a document and implementation disagree; report and resolve the discrepancy rather than inventing behavior.

## Stack and dependencies

Next.js App Router, strict TypeScript, React, pnpm, Tailwind/shadcn, AG Grid Community, Drizzle/pg, Better Auth, React Hook Form/Zod, TanStack Query, Vitest, and Playwright. Resolve exact versions from package.json and the lockfile. Use pnpm only for this project's JavaScript dependencies and scripts.

Use installed dependencies. Ask for explicit approval before adding an external dependency, changing the lockfile for an upgrade, or replacing a stack component, unless that exact change is already authorized. Do not introduce FastAPI, Python application code, NestJS/Express, Redis, WebSocket/Socket.IO, cloud services, or another ORM as a side effect of a feature.

Load only relevant installed skills listed in [skill registry](docs/agents/skills.md). Skill examples never override this project's TanStack Query, PostgreSQL local, migration, or deployment choices.

## Feature-based architecture

Dependency direction is `app -> features -> shared`; app may also import shared. The canonical directory map is in [architecture](docs/ARCHITECTURE.md).

- app/: Next.js routing, layouts, metadata, providers composition, and thin HTTP/Server Action adapters. Delegate domain validation, authorization, and workflows to the owning feature.
- features/<feature>/: components, hooks, schemas, types, and server modules owned by that capability. Create subdirectories only when needed. Domain tables, repositories, and services stay with their feature.
- shared/: reusable domain-neutral UI, layout, providers, config, helpers, and database infrastructure. Never promote code to shared just because it might be reused later.
- shared must not import features or app. Features must not import app. Do not create global services/, repositories/, hooks/, or types/ as a dumping ground for feature code.
- Imports within a feature may use relative paths; cross-boundary imports use @/. Expose narrow, named modules such as server/service.ts, schemas.ts, or components/<screen>.tsx. Avoid catch-all index.ts barrels and exports mixing client/server modules.
- Features must not deep-import another feature's private components/repositories/schema. If integration is necessary, agree on a narrow contract or coordinate in app/server orchestration, document it, and keep dependencies acyclic.
- Apply Atomic Design only to handwritten, domain-neutral UI under `src/shared/components`; organize `src/features/<feature>/components` by feature responsibility without atomic-level directories; follow [the design system](docs/engineering/design-system.md#atomic-design--quy-ước-đã-chốt-2026-11-09). Keep shadcn-generated components in `shared/components/ui`; create atomic-level directories only when needed. Existing shared UI is migrated when its screen is refactored. Business UI stays in its owning feature.
- Server Components are the default. Add "use client" only at interactive boundaries. Protect runtime DB/auth/env/server modules with server-only; never import them through a client-facing export.
- Pure schema definitions used by Drizzle CLI must not import runtime env, create DB connections, or execute side effects. Update Drizzle's explicit schema paths when adding feature-owned tables. Keep applied SQL migrations immutable.
- Colocate feature unit tests with the feature. Keep cross-feature/database integration and browser journeys under tests/. See the test guide for configured discovery patterns.

## Styling

- Use Tailwind CSS utility classes in JSX/TSX for all new or refactored application UI. Compose conditional classes with the existing `cn` helper and use existing shadcn components.
- Do not create component/feature `.css`, `.module.css`, Sass files, style tags, or inline style objects for application styling. Express responsive layouts, dark mode, interaction states, and scoped token overrides with Tailwind utilities and variants.
- Keep `src/app/globals.css` for framework imports, shared theme tokens, and genuinely global base rules only; do not move component styles there to bypass this rule.
- Preserve required third-party stylesheet imports and existing legacy CSS outside the task scope. Migrate owned component styles to Tailwind when refactoring that component. Any new exception requires explicit user authorization.

## Backend and realtime invariants

Validate external data with Zod at the trust boundary. TypeScript types do not validate HTTP bodies, query parameters, events, or database JSON. Authorize every server query/mutation using the session and group membership; hidden UI controls are not authorization.

Keep domain writes and durable notifications transactional. Use revision checks for concurrent edits and idempotency for retries. Do not treat an empty cell as reviewed; preserve recorded error codes when marking a correction.

Realtime remains HTTP mutations + SSE + PostgreSQL LISTEN/NOTIFY. A transport delivers events; it does not own business rules. Feature services must not depend on SSE connections or React. PostgreSQL is the durable source; reconnects must recover missed notifications. Use a dedicated listener per process, bounded buffers, heartbeat, cancellation, cleanup, and recipient authorization. The SSE endpoint carries durable notification replay and transient Job change signals. Keep Job data reads on authorized HTTP endpoints.

Business permissions, frame ranges, and overlapping submissions still have open decisions. Ask for the relevant decision before implementing dependent behavior; continue independent work.

## Security, errors, and logging

Never hard-code, print, or commit secrets or local .env contents. Use validated server env. Read .env.example for variable names; do not open secret-bearing files unless necessary and explicitly authorized. Keep secret data and server modules out of browser bundles.

Treat external input as untrusted. Use parameterized queries/Drizzle expressions, validate identifiers and payload sizes, and scope reads/writes by membership. Use established auth-library token/session verification rather than custom cryptography.

Catch unknown errors at boundaries, narrow their types, and either handle them meaningfully or rethrow with context. Return sanitized errors without stack traces, internal paths, SQL, or credentials. Use stable log messages with structured fields; log metadata, not raw tokens, cookies, or sensitive bodies.

## Documentation responsibilities

- [Documentation index and policy](docs/README.md): canonical document placement, naming, reading paths, and maintenance workflow. Update its navigation when adding or moving documents.
- [ARCHITECTURE.md](docs/ARCHITECTURE.md): implemented module map, flows, boundaries, contracts, and invariants. Every behavioral claim must be grounded in code. Update on boundary/flow/schema changes; do not put milestones or to-do lists here.
- [ROADMAP.md](docs/ROADMAP.md): built, active, next, and intentionally deferred milestones. Use atomic T1/T2 tasks with WHAT, WHERE, and VERIFY; link to the plan for details. Mark completion with its date only after verification.
- docs/plans/mXX-slug.md: HOW for a non-trivial milestone, written before implementation. Include integration points and verification. Keep completed plans as design history.
- Architecture does not link back to roadmap/plans. Roadmap links to plans; plans link to architecture. Avoid duplicating source-of-truth content across these files.
- Use relative Markdown links for document and code citations. Resolve paths from the containing file: docs/plans/ and docs/engineering/ use ../../ for repository files; docs/archive/setup/ uses ../../../. The existing setup plan retains its historical name.

## Ownership and delegation

Lead owns package manifests, lockfile, shared configuration, schema aggregation, and migration ordering. Assign one writer per file. Delegate only when the user or applicable project/runtime instructions authorize it; only independent tasks with explicit file scope and acceptance criteria may run concurrently. Prefer feature ownership over separate frontend/backend writers touching the same feature files.

Use native collaboration tools available in the active runtime; Markdown documents do not register agents. Do not hard-code concurrency limits or assume runtime capabilities. See [agent workflow](docs/agents/README.md) and [task template](docs/agents/task-template.md). Handoff must list changed files, checks actually run, results, unresolved issues, and dependencies.

## Execution and verification

The user's request authorizes necessary, reversible edits and relevant local checks within that scope. Announce meaningful changes and verification before executing them; do not silently install, launch background services, or mutate external systems. Ask when an action exceeds scope, adds dependencies, or requires an unresolved product decision.

For destructive operations such as deleting data/volumes, destructive SQL, hard resets, force pushes, or overwriting unrelated work, explain exactly what will be affected and obtain explicit approval. Never run them as routine cleanup. Do not create commits or push unless requested.

Before finishing, run relevant pnpm checks: lint, typecheck, test, build, test:e2e. Run database integration against a separate test database only when database behavior changes. Browser tests must exercise the current source, not a stale Docker image or unrelated dev server. Do not require real network, cloud credentials, or production data for default unit tests. Never claim an unrun check passed; report failures and limitations.

Use scratch/ only for disposable exploration and never import it from application code/tests. Keep runtime artifacts, credentials, and generated build/test output out of Git. Work only in the project and paths needed for the authorized task.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
