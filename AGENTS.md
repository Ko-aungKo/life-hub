# LifeHub repository instructions

LifeHub is a personal productivity application. Phase 1 implements the foundation; activity on the dashboard is example data. Read [docs/PROGRESS.md](docs/PROGRESS.md) for evidence and open issues, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for implementation details, and [docs/PLAN.md](docs/PLAN.md) for phase boundaries.

## Stack and structure

- Svelte 5, SvelteKit 2, strict TypeScript 6, Tailwind CSS 4, committed shadcn-svelte Nova button, Bits UI, and `@lucide/svelte`.
- Supabase SSR and Supabase Auth with PostgreSQL; Zod validates input. Use pnpm 10.22.0. Exact versions live in `package.json` and `pnpm-lock.yaml`; do not upgrade them incidentally.
- One full-stack SvelteKit application with the Vercel adapter; no separately deployed backend.
- `src/lib/features/` holds feature UI and schemas; `src/lib/components/` holds shared UI; `src/lib/server/` holds server-only auth/config/database operations; `src/lib/types/` holds database types.
- `(auth)` routes contain forms; `(app)` routes share the protected shell. `auth/confirm` and `auth/logout` are endpoints. Route groups are not URL segments.

## Conventions and security

- Follow existing PascalCase component names, camelCase TypeScript identifiers, and snake_case database fields. Use `$lib` imports and generated `./$types` route types.
- Use typed `$props()`, `$state`, `$derived`, snippets and explicit event handlers. Keep state local unless sharing is necessary. Use `$effect` only for an actual reactive side effect.
- Prefer small typed components and reusable feature logic. Reuse the design tokens, `cn`, Button and existing dashboard components. Preserve LifeHub's green accent, neutral surfaces and dark theme.
- Keep secrets, database queries and authentication operations server-only. Never print `.env`, tokens, cookies or passwords; `.env.example` contains names/placeholders only. Never add a default account or authentication bypass.
- Verify identity on the server; do not authorize from client state, user metadata or an unvalidated session. Preserve the hook guard and explicitly authorize new server operations, including routes outside `(app)`.
- Validate writes with Zod, derive ownership from the verified user, and enforce ownership in PostgreSQL RLS. Use the request-scoped client with the publishable key; do not introduce service-role access for normal user operations.
- Preserve same-origin form protection, POST logout and private response caching. Do not apply migrations or mutate hosted data as part of a read-only review.

## Skills

Read the applicable repository skill when its subject is part of the task:

| Skill                                                                | Use for                                                              |
| -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [svelte-development](.agents/skills/svelte-development/SKILL.md)     | Components, routes, forms, types and reactive state                  |
| [supabase-development](.agents/skills/supabase-development/SKILL.md) | Authentication, request clients, database access, migrations and RLS |
| [ui-design](.agents/skills/ui-design/SKILL.md)                       | Visual changes, responsive behavior, themes and accessibility        |
| [code-verification](.agents/skills/code-verification/SKILL.md)       | Checks, tests, reviews, build validation and evidence-based handoff  |

Use multiple skills when needed, without expanding the authorized task. These files are instructions, not evidence that the application is verified.

## Workflow and scope

1. Inspect relevant source and current progress; state the scope and acceptance criteria before substantial work.
2. Make the smallest authorized change. Separate implemented, verified, incomplete and planned work. For review-only requests, document findings without fixing application code.
3. Run applicable checks: `pnpm check`, `pnpm lint`, `pnpm test`, `pnpm build`. In this Windows PowerShell environment use `pnpm.cmd`. The verification skill describes limitations and reporting.
4. Format only authorized files. Do not run repository-wide `pnpm format` during documentation-only work. Never edit generated `.svelte-kit`, `.vercel` or dependency files to hide errors.
5. Update progress with the date, command result, warnings and unverified behavior. Update architecture for accepted structural changes and the plan for accepted scope changes. Keep setup instructions in the README.

Current scope is retrospective Phase 0: instructions, skills and documentation only. Do not change application behavior, UI, dependencies, database schema or auth logic in this phase. Phase 2 requires explicit user approval; planned work does not authorize implementation. Do not commit, push or deploy without approval.
