---
name: supabase-development
description: Develop or review LifeHub Supabase SSR authentication, PostgreSQL migrations, RLS policies, and server-only database operations. Use when a task touches identity, private data, or database configuration.
---

# LifeHub Supabase development

Inspect `src/hooks.server.ts`, `src/lib/server/`, the affected routes and migrations. Read [architecture](../../../docs/ARCHITECTURE.md) for the current schema and [progress](../../../docs/PROGRESS.md) for unverified integration behavior.

## Preserve the identity boundary

- The hook creates a new typed SSR client per request using cookie `getAll`/`setAll`, calls `auth.getUser()`, and sets `locals.user`. Do not authorize from `getSession()` alone, client props or `raw_user_meta_data`.
- Cookies use path `/`, HTTP-only, SameSite=Lax and Secure on HTTPS. This app has no browser Supabase client; adding one requires an explicit session-sharing design, not removing HTTP-only protection incidentally.
- `(app)` requests are guarded by the hook and the layout calls `requireUser`. Explicitly guard new writes and endpoints, especially outside that group; use the verified ID to assign ownership.
- Preserve POST-only local logout and the fixed confirmation destinations. `auth/confirm` accepts only `signup`/`recovery` token hashes; it does not handle default URL-fragment sessions, arbitrary `next` redirects or PKCE code callbacks.
- Password updates currently require a verified user and request global sign-out. Do not describe global logout as immediate expiry of every already-issued access token. Record hosted Auth settings and session behavior as unverified until tested.

## Database and migrations

- The only current application table is `public.profiles`, linked to `auth.users`. Normal app operations use the request client; no service-role key is needed.
- For an authorized schema change, add an ordered SQL migration under `supabase/migrations/`; do not rewrite an already-applied migration. Include constraints, deliberate indexes, grants and RLS in the same change. Avoid unrelated schema changes.
- Use UUID identity/ownership and appropriate PostgreSQL types; choose date-only versus timestamp fields deliberately. Define time-zone and recurrence semantics before implementing future recurring records.
- Enable RLS for every new private table. Use explicit role grants plus per-operation ownership policies; writes need both an ownership predicate and ownership checks for new values. Enforce ownership of referenced records too, not just foreign-key existence.
- Mirror the profile policy's least-privilege approach, not its exact operations: profiles allow SELECT and UPDATE of `full_name`, but no direct client INSERT/DELETE or ownership/timestamp edits. New feature tables may require different authorized operations.
- For SECURITY DEFINER functions, fix `search_path`, qualify referenced relations and restrict execution. Keep profile creation owned by the Auth trigger.
- Maintain `src/lib/types/database.ts` with approved schema changes. It is currently hand-maintained, not automatically generated; verify types against the applied development schema when access exists.
- Keep queries in `src/lib/server/`, use explicit columns and owner filters, and handle returned errors. RLS remains necessary even when an application query has an owner filter.

## Configuration and proof

- Use `$env/dynamic/private` with `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SITE_URL`; document names/placeholders in `.env.example`. Never print or copy real `.env` contents into reports.
- Keep template and redirect configuration aligned with the README's `/auth/confirm` links. A constructed client or existing `.env` is not proof of connectivity, correct keys, successful migration or email delivery.
- Obtain authorization before applying hosted migrations or creating test accounts/data. A code review does not authorize SQL execution against the connected project.
- When integration testing is authorized, use two independent user sessions plus an anonymous client to prove cross-user isolation for each operation and ownership update. Do not test RLS with an elevated key. Verify registration/profile creation, email confirmation, recovery, refresh and logout separately.
- Report mocked unit tests separately from live authentication and SQL-policy results. Record failures without exposing identities, tokens or passwords.
