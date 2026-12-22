# LifeHub architecture

Reviewed 2026-12-22 against the existing application. Implementation is not proof of live integration; see [PROGRESS.md](PROGRESS.md).

## Stack

| Area         | Installed versions                                                       |
| ------------ | ------------------------------------------------------------------------ |
| Framework    | Svelte 5.63.0, SvelteKit 2.70.4                                          |
| Build        | TypeScript 6.0.3, Vite 8.4.5, Svelte Vite plugin 7.4.0                   |
| UI           | Tailwind and its Vite plugin 4.3.5, Bits UI 2.24.3, Lucide Svelte 1.95.0 |
| Utilities    | clsx 2.1.1, tailwind-merge 3.7.3, tailwind-variants 3.3.1                |
| Backend      | Supabase SSR 0.12.7, supabase-js 2.121.0, Zod 4.6.7                      |
| Verification | svelte-check 4.8.2, Vitest 5.1.2, ESLint 10.17.0, Prettier 3.10.3        |
| Deployment   | adapter-vercel 6.3.5                                                     |

The shadcn-svelte Nova Button is committed source, not a runtime package. PostgreSQL is hosted by Supabase; the actual server version is unverified. Node observed locally: 24.12.0; package engine minimum: 22.12.0; pnpm: 10.22.0. The manifest and lockfile are authoritative for remaining tooling versions. pnpm uses a hoisted node linker.

## Responsibilities and folders

- `src/hooks.server.ts`: request-scoped Supabase client, validated identity, protected-route guard and response headers.
- `src/lib/server/`: auth actions, private environment configuration and profile queries.
- `src/lib/features/auth/`: Zod schemas, reusable AuthForm and validation tests.
- `src/lib/features/dashboard/`: display components, navigation and explicitly illustrative records.
- `src/lib/components/`: Brand, ThemeToggle and shared UI; `utils.ts` provides class merging and component helper types.
- `src/lib/types/database.ts`: hand-maintained profile database types; `app.d.ts` types request locals.
- `src/routes/(auth)/`: login, registration and password recovery forms.
- `src/routes/(app)/`: protected shell, overview and a dynamic placeholder route restricted to six known features.
- `src/routes/auth/`: token confirmation and POST logout endpoints.
- `supabase/migrations/`: one profile migration; no tasks, habits, notes or events tables.

SvelteKit provides both UI and server behavior; there is no separate backend. Components use typed props, local runes, snippets and event handlers. Browser preferences and date localization initialize after mounting. Form enhancement uses an attachment around SvelteKit enhance; plain POST actions remain available. Loads return minimal serializable user/profile information, never the client or session.

## Authentication request flow

1. The hook reads cookies and constructs an SSR client using private environment variables.
2. `auth.getUser()` validates identity; failed validation leaves `locals.user` null.
3. Requests whose route ID begins with `/(app)` redirect unauthenticated users to login. The app layout also calls `requireUser` and queries the user's profile.
4. Registration validates name/email/password and calls signUp. Email verification depends on hosted settings and the README's custom template.
5. `/auth/confirm` verifies only signup/recovery token hashes and redirects to fixed overview/reset destinations. There is no generic external redirect, URL-fragment handler or code callback.
6. Login calls signInWithPassword. Forgot password requests an email; reset requires a verified user, changes the password and requests global sign-out.
7. Logout is POST-only and uses local scope. Existing access-token expiry behavior must be verified separately from refresh-token revocation.

There is no default account or demo authentication bypass. No browser Supabase client is instantiated. Cookies are HTTP-only, SameSite=Lax, path `/`, and Secure on HTTPS. New browser data access would require an explicit session design.

## Database and security

`profiles.id` is a UUID primary key referencing `auth.users(id)` with cascade deletion. `full_name` is non-null text limited to 80 characters; creation/update timestamps default to now. An Auth insert trigger creates profiles, and the migration backfills existing users. A separate trigger maintains the update timestamp.

RLS checks `auth.uid() = id` for SELECT and UPDATE, including an UPDATE check. Authenticated clients receive SELECT and only column-level UPDATE on `full_name`; anonymous access and direct client INSERT/DELETE are not granted. The creation function is SECURITY DEFINER with a fixed empty search path and qualified relations. Function execution privileges are restricted.

The profile query selects explicit fields and filters by verified user ID. User metadata supplies display text, never authorization. Schema deployment and two-user isolation have not been established by executing the migration or policies in this review.

Environment names are `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SITE_URL`, read through `$env/dynamic/private`. No service-role key is required. Zod validates submitted fields; passwords are not returned in action results. Same-origin form protection remains at the framework default. Resolved responses receive private/no-store, nosniff, frame-denial and referrer-policy headers. The hook's early redirects occur before those explicit response-header assignments.

## Design system

`app.css` owns Tailwind 4 semantic tokens, light/dark palettes and reduced-motion styling. Primary colors are green (#147d65 light, #75d6b2 dark), with neutral panels and a 0.7rem base radius. The Inter/system font stack does not download Inter. Shared panel/field/label classes and the Nova Button support consistent styling.

Desktop navigation collapses; mobile uses Bits UI Dialog; the account menu uses Bits UI DropdownMenu. Preferences use localStorage. The overview date starts with server time and switches to browser-local time. Stats and chart records are examples, and quick actions lead to placeholders. The chart supplies a screen-reader table. Runtime accessibility and responsive layout remain unverified in this review.

## Deployment decisions

Vercel is the intended deployment target, with SSR and client output built together. Packaging requires filesystem operations that have failed on this Windows environment. A successful compilation is not successful packaging or deployment. No CI pipeline or E2E runner is configured. No deployment occurred.

Keep the current framework versions, SSR-only auth boundary and feature separation unless an approved change warrants revisiting them. See [PLAN.md](PLAN.md) for future scope and [PROGRESS.md](PROGRESS.md) for limitations.
