---
name: ui-design
description: Extend or review LifeHub's existing UI, Tailwind design tokens, shadcn-svelte components, responsive navigation, themes, and accessibility. Use for visual or interaction work while preserving the established identity.
---

# LifeHub UI design

Inspect `src/app.css`, the relevant route and nearby components before changing visuals. Preserve the calm productivity identity; a new feature is not permission to redesign the shell. See [architecture](../../../docs/ARCHITECTURE.md) for the component map.

## Reuse the current design system

- Tailwind 4 uses CSS-first `@theme inline` tokens in `app.css`, not a Tailwind 3 configuration file. Prefer `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary` and other semantic tokens over new hard-coded colors.
- Light primary is `#147d65`, dark primary is `#75d6b2`, and the base radius is `0.7rem`. Preserve neutral surfaces, subtle borders and restrained shadows. Do not introduce gradients or decorative imagery without a product reason.
- The font stack names Inter but does not bundle/download it; system sans-serif fallbacks are intentional current behavior. Match existing heading, body and metadata hierarchy rather than adding font dependencies.
- Reuse `.panel`, `.field`, `.label`, `cn` and the committed Nova Button. `components.json` configures shadcn-svelte; only Button is vendored today. Dialog and DropdownMenu are used directly from Bits UI.
- Inspect existing component exports before adding a primitive. Preserve local modifications if using a generator in an authorized task. Import icons from `@lucide/svelte`, not deprecated `lucide-svelte`.

## Layout and interaction

- Preserve the desktop sidebar, top bar and maximum content width. Navigation is shared through `SidebarNav`; the mobile drawer uses Bits UI Dialog. Keep labels, active states and collapsed accessible names consistent.
- Use the existing spacing rhythm: page padding 5/8/10, panel padding 5/6 and grid gaps 4/6. Keep primary touch controls at least 44px high; the primitive Button defaults to 32px, so supply `min-h-11` or `min-h-12` where needed.
- Use native links for navigation and buttons/forms for actions. Account logout must remain a POST; preserve keyboard-operable menu items and focus restoration.
- For theme changes, preserve the `.dark` class, initial theme script and `lifehub-theme` preference. Keep SSR/browser boundaries intact. Test both palettes and storage-denied behavior rather than assuming initial system preference always succeeds.
- Ensure keyboard focus is visible, controls have labels, forms expose status/errors, navigation exposes `aria-current`, and dialogs retain focus management. Preserve the weekly chart's accessible table and reduced-motion CSS.

## States and validation

- Provide loading/pending, empty, validation-error and service-error states. Don't show a successful mutation until the server confirms it. Keep status explanations useful to users rather than exposing internal implementation details.
- Keep demo records visibly labeled until replaced by real authorized data. The current task rows are display-only; quick actions navigate to placeholders. Do not make them appear to save data during a UI-only task.
- Check narrow mobile (about 360px), tablet and desktop layouts, long names/text, zoom and both themes. Verify tab order, Escape, menu arrow keys and focus return using a browser when available.
- Compilation and accessibility lint do not prove visual quality or runtime accessibility. If browser tools are unavailable, state that limitation and record the outstanding checks. Follow the code-verification skill for the final evidence report.
