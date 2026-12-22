---
name: code-verification
description: Verify LifeHub changes or audit an existing phase using type checks, formatting, lint, tests, security review and production builds. Use for review, regression checks and accurate completion reports; do not infer authorization to fix review findings.
---

# LifeHub verification

Read the requested scope and [progress](../../../docs/PROGRESS.md) first. Record current results rather than repeating historical claims. In review-only work, do not fix application code, add tests/dependencies, change OS settings, or modify migrations to get a green result.

## Run the existing checks

Use the installed lockfile toolchain; do not upgrade it. Windows PowerShell uses `pnpm.cmd` because the `pnpm.ps1` shim may be restricted.

| Command          | Meaning                                                                   |
| ---------------- | ------------------------------------------------------------------------- |
| `pnpm.cmd check` | Regenerate SvelteKit types and run strict `svelte-check`                  |
| `pnpm.cmd lint`  | Prettier check followed by ESLint; if formatting fails ESLint has not run |
| `pnpm.cmd test`  | Vitest's existing Node-environment `src/**/*.test.ts` suites              |
| `pnpm.cmd build` | Vite SSR/client compilation followed by Vercel packaging                  |

- Wait for process completion and capture exit code plus meaningful warnings. Don't equate printed bundle output with a successful build.
- Run independent read-only checks together when useful, but avoid simultaneous dev/build or multiple SvelteKit-generation operations. `check` and `build` write generated output, not source.
- If dependencies are unavailable, report the blocker; install only within the user's authorized scope. Do not silently change package versions or adapters.
- If sandbox permissions cause a failure, use the environment's approval mechanism for a retry. Do not bypass it. The observed Windows Vercel failure is `EPERM` for symbolic links; document it if it persists. Do not patch `node_modules`, enable Developer Mode or substitute another adapter merely to pass a review.
- Do not run broad `pnpm format` in documentation-only work. Format only permitted paths, then run the normal lint command. Preserve unrelated user edits.

## Test coverage and manual checks

- Existing tests cover auth validation and mocked server actions, confirmation restrictions, an unauthenticated guard and cache headers. Read their assertions before claiming coverage. They do not establish live cookie refresh, email delivery, migrations, RLS, browser behavior or deployment success.
- There is currently no integration database suite, browser/E2E runner or `test:e2e` script. Do not invent a passing E2E result or introduce a runner during a review-only phase.
- When authorized to add behavior, test observable outcomes and relevant failure boundaries. Use isolated development fixtures for integration/E2E checks; avoid real user data. Include ownership and repeat-submission cases for future mutations.
- For an authorized browser check, exercise auth flows, expiry/recovery, protected pages, mobile navigation, menu keyboard behavior and themes. Record the URL/environment and viewport coverage without credentials. An HTTP smoke test is not a visual or interactive browser test.

## Security review

- Trace a request from hook to action/query: validated identity, Zod parsing, owner-derived IDs, request-scoped client, RLS and column privileges. Examine route guards outside `(app)` and reject arbitrary external redirect destinations.
- Check that secrets/session data are not returned or logged, mutations use suitable methods, same-origin protection remains enabled, and private responses aren't cached publicly.
- Review SQL policies and triggers statically without applying them. Live two-user/anonymous RLS testing requires a suitable project and authorization. Record schema deployment as unknown if it cannot be inspected.
- Separate confirmed source findings, user-reported symptoms and untested risks. Generic errors can obscure configuration failures; do not infer a root cause without evidence.

## Handoff

Update `docs/PROGRESS.md` with date (user timezone), commands, pass/fail/blocked status, warnings, coverage limits and unresolved findings. Keep historical checks labeled historical. Update architecture/plan only for actual structural or scope changes. Report files changed and whether the phase's acceptance criteria are met. Stop at the approved phase boundary; a readiness recommendation does not authorize the next phase.
