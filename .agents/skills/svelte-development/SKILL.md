---
name: svelte-development
description: Develop or review LifeHub Svelte 5 components, SvelteKit routes, server loads, form actions, and TypeScript state. Use for application implementation or review within the approved phase.
---

# LifeHub Svelte development

Read the relevant source first. Use [architecture](../../../docs/ARCHITECTURE.md) for boundaries and [progress](../../../docs/PROGRESS.md) for known limitations. A review request does not authorize refactoring or bug fixes.

## Follow the installed implementation

- Use Svelte 5 runes and SvelteKit 2 APIs compatible with the lockfile. Do not copy SvelteKit 3 examples or update dependencies as a side effect.
- Annotate destructuring: `let { data }: PageProps = $props();`, importing generated route types from `./$types`. `$props` does not take a generic argument. Use narrow prop interfaces and `import type`; avoid `any` and casts that conceal validation gaps.
- Use `$state` for mutable local UI state and `$derived` for computed values. Prefer named event handlers for user actions. Use `$effect` only when synchronization with an external system genuinely needs reactive reruns; do not use it to compute state or submit forms.
- Use `onclick` and other event properties, snippets and `{@render ...}`. Follow `AuthForm.svelte` for the `fromAction(enhance, ...)` attachment, rather than introducing deprecated `use:` syntax.
- Use `onMount` for browser-only setup and return timer/subscription cleanup. Avoid `window`, DOM, localStorage and browser time-zone reads during SSR. The overview uses server time initially and browser time after mount to avoid hydration mismatch.
- Use `$app/state` for page/navigation state and `$app/paths.resolve` for internal links. The generic Button accepts external links too, so callers resolve internal destinations.

## Keep server and UI responsibilities separate

- Prefer `+page.server.ts` / `+layout.server.ts` for authorized data loading. Return only the serializable data the page needs, never a Supabase client, full session or secret.
- Use form actions for same-origin form mutations and `+server.ts` for appropriate HTTP endpoints. Keep route adapters small; reuse `src/lib/server/` operations and `features/<feature>/` validation.
- Validate submitted FormData on the server and return `fail(...)` for expected validation failures. Let SvelteKit redirects propagate; do not swallow them in broad exception handlers.
- Protected layouts are not sufficient authorization for new operations. Follow the server hook and `requireUser` model; explicitly guard new actions/endpoints and scope queries to the verified user.
- Keep plain form POST behavior usable without enhancement. With enhancement, handle pending/error states and clear pending state in `finally`. Do not return submitted passwords in action results.

## Extend existing components deliberately

- Reuse `features/auth/AuthForm.svelte`, dashboard presentation components and `components/ui/button` when they fit. Keep data access out of display components.
- Keep business types separate from UI-only props. The current `DemoTask` and `DemoEvent` are illustrative and have no IDs; future persisted records need stable IDs and list keys rather than titles.
- Reuse `cn` from `$lib/utils` for class merging. Keep shared primitives in `components/`, feature UI in `features/<feature>/`, and database operations in server-only modules. Do not introduce global stores or a separate backend without a concrete need and authorization.
- Reuse existing tests for affected behavior and follow the code-verification skill for acceptance. Generated framework deprecation warnings are not permission to rewrite application code or vendor output.
