# LifeHub · Phase 1

Repository workflow: [AGENTS.md](AGENTS.md). See [architecture](docs/ARCHITECTURE.md), [phase plan](docs/PLAN.md), and [current progress and verification limits](docs/PROGRESS.md) for the retrospective Phase 0 review. Phase 2 requires explicit approval.

A SvelteKit foundation for a personal productivity workspace. Phase 1 includes cookie-based Supabase authentication, a private profile schema, a responsive application shell, and a dashboard with **explicitly illustrative data**. Tasks, habits, calendars, notes, analytics, and settings are placeholders; no tracking or AI features are implemented.

## Local setup

Use Node.js 24 LTS and pnpm 10.22.0 (the version in `packageManager`). On Windows with restricted PowerShell execution policies, use `pnpm.cmd` instead of `pnpm`.

```sh
pnpm install --frozen-lockfile
cp .env.example .env
pnpm dev
```

PowerShell: use `Copy-Item .env.example .env` for the copy step. Open the local URL printed by Vite. Without configuration, the sign-in page displays a setup message and authentication is disabled. Protected routes never fall back to a demo user.

Set these server environment variables:

| Variable                   | Value                                                  |
| -------------------------- | ------------------------------------------------------ |
| `SUPABASE_URL`             | Your Supabase project's HTTPS URL                      |
| `SUPABASE_PUBLISHABLE_KEY` | Its publishable key (a legacy anon key also works)     |
| `SITE_URL`                 | Exact application origin, e.g. `http://localhost:5173` |

No service-role key is used or needed. Do not add credentials to source control. All database/auth calls use request-scoped, server-only clients.

## Supabase setup (required)

1. Create a Supabase project. In its SQL Editor, run `supabase/migrations/202612220001_profiles.sql` once. Alternatively, use the Supabase CLI to link the project and apply the migration with `supabase db push`.
2. Enable the email/password provider and **Confirm email**. Set the minimum password length to 12 to match the application. The app also limits new passwords to 128 characters.
3. In Authentication → URL Configuration, set Site URL to the same origin as `SITE_URL`. Add `http://localhost:5173/auth/confirm` to allowed redirect URLs; add the exact production equivalent when deploying.
4. Configure the following Auth email templates. **These token-hash templates are required**; the app intentionally uses fixed destinations and does not accept arbitrary callback redirects or URL-fragment sessions.

Confirm signup:

```html
<h2>Welcome to LifeHub</h2>
<p>
	<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup"
		>Verify your email</a
	>
</p>
```

Reset password:

```html
<h2>Reset your LifeHub password</h2>
<p>
	<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery"
		>Choose a new password</a
	>
</p>
```

Use a separate Supabase project for production so email template origins and user data stay isolated. Configure production SMTP, Auth rate limits, and email delivery before launch. Built-in email delivery is intended for limited testing. Avoid email providers that rewrite or prefetch single-use confirmation links.

## Architecture

```text
src/
  hooks.server.ts                 Request client, verified user, route guard, cache headers
  lib/
    components/                  Brand, theme switcher, shadcn-svelte UI
    features/auth/               Zod schemas, auth form, validation tests
    features/dashboard/          Navigation, cards, chart, example records
    server/                      Config, auth actions, profile queries, server tests
    types/database.ts            Profile schema types
  routes/
    (auth)/                      Login, registration, forgot/reset password
    (app)/                       Protected shell, overview, feature placeholders
    auth/confirm/                Server token verification
    auth/logout/                 POST-only logout
supabase/migrations/              Profile table, creation trigger, RLS
```

The server hook validates cookies through `auth.getUser()` before any protected route or action runs; layouts also require a user. No authorization decision relies on `getSession()`. The SSR client refreshes cookies as necessary. Authentication cookies are HTTP-only, SameSite=Lax, and Secure on HTTPS. This phase has no browser Supabase client; future client-side access requires deliberate session synchronization design.

SvelteKit's same-origin form checks remain enabled. Authenticated responses are private/non-cacheable, and logout is POST-only. Recovery updates the password and requests global sign-out; already issued access tokens remain valid until their configured expiry, as with Supabase sessions generally.

The database trigger creates profiles when Auth users are created. RLS permits users to select and update only their own profile. Column grants limit updates to `full_name`; clients cannot create or delete profiles, change ownership, or edit timestamps. Auth metadata is only a display name, never an authorization source. The migration backfills existing users and cascades profile deletion when an Auth user is deleted. Use the same ownership/RLS model for future private tables.

## UI and scope

- Desktop sidebar supports collapse; mobile navigation uses a focus-trapped Bits UI dialog.
- Account menu, keyboard focus indicators, skip link, semantic form labels, submission feedback, route loading status, error page and empty states.
- Theme uses the system preference initially and saves an explicit choice locally. Motion respects reduced-motion preferences.
- Overview includes greeting, browser-local date, summary cards, sample tasks/events, an accessible weekly chart, and quick links to feature placeholders.
- shadcn-svelte's official Nova button source is committed under `src/lib/components/ui`. `components.json` supports adding further components. Bits UI supplies accessible menu/dialog behavior.

The lockfile pins the resolved toolchain. SvelteKit 2 and adapter-vercel 6 are chosen because the installed Bits UI dependency supports Kit 2; TypeScript 6.0 is the newest line supported by the lint toolchain. Lucide uses its maintained `@lucide/svelte` package, replacing deprecated `lucide-svelte`.

The project uses pnpm's `hoisted` node linker to avoid package-directory symbolic links. The Vercel adapter still creates route-level symbolic links, so its packaging step requires Windows symbolic-link privileges (for example, Developer Mode) or a Linux/Vercel build environment. SvelteKit 2 currently emits a few Svelte deprecation warnings in its generated root component during builds; application components use modern syntax and pass `svelte-check` without warnings.

## Verification

```sh
pnpm check
pnpm lint
pnpm test
pnpm build
```

`pnpm format` applies Prettier. Automated tests exercise validation boundaries, server auth actions, token-type restrictions, fixed redirect destinations, unauthenticated route protection, and private cache headers. Supabase calls are mocked in unit tests; those tests do **not** validate a live Supabase project or prove database isolation.

Verified during implementation: type checking (zero errors/warnings), lint/format checks, and all 20 unit tests passed. HTTP checks against the compiled app passed for public auth screens, protected-page redirects, invalid confirmation links, POST-only logout, and cross-origin form rejection. Both production bundles compiled; final Vercel packaging was blocked by Windows `EPERM` when creating a route symlink. Live Supabase flows, applied migrations/RLS, and browser visual/interaction checks were not verified in this environment.

After connecting a real project, perform this integration check:

1. Register a fresh email, follow the verification email, and confirm its profile exists.
2. Log out, log back in, reload a protected URL, and confirm invalid credentials and expired links show useful errors.
3. Request a password reset, open it in another browser, save a new password, and sign in again.
4. Test with two users using their own authenticated Supabase clients: each can select/update its own profile, cannot read/update the other's profile, cannot change `id`/timestamps, and cannot insert/delete profiles. An anonymous client must not access profiles. Do not use a service-role key for this check; it bypasses RLS.
5. Test keyboard-only account menus and mobile navigation, light/dark mode, 360px mobile and desktop layouts. Confirm no content overflows and focus returns to the navigation trigger on close.

## Future Vercel deployment

Import the repository into Vercel using its SvelteKit preset and Node.js 24. Use `pnpm install --frozen-lockfile` and `pnpm build`; the configured adapter emits Vercel output. Set the three environment variables per environment, apply the database migration, configure Auth templates/URLs and SMTP, and complete the integration checks above before opening access. This task does not provision Supabase or deploy a site.

## Remaining work

Connect a real Supabase project and verify email delivery, password recovery, and RLS with two accounts. Subsequent phases can replace demo records with task/habit/event/note features and add profile editing, reminders and analytics. Each new database table needs its own migration, ownership policy and server validation. No Phase 2–4 behavior is included here.

Implementation references: [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=sveltekit), [shadcn-svelte installation](https://www.shadcn-svelte.com/docs/installation/sveltekit).
