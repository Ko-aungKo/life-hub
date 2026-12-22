# LifeHub development plan

This roadmap is scope documentation, not authorization to implement later phases. Evidence and current status live in [PROGRESS.md](PROGRESS.md).

## Phase 0 — Retrospective AI setup

Deliver repository instructions, four focused skills, architecture documentation, this roadmap and an evidence-based progress record. Review the existing source and run checks without changing application behavior, dependencies, schema or UI.

Acceptance: requested files exist; skill frontmatter and links are checked; verification results distinguish passed, failed and unverified work; findings are recorded without automatic fixes. Stop and obtain user approval before Phase 2.

## Phase 1 — Foundation

Deliver SvelteKit tooling, Supabase SSR auth, private profiles/RLS, protected navigation, responsive themes, reusable overview components and labeled placeholders.

Acceptance: registration/verification/login/logout/recovery work against a development project; profile creation and two-user isolation are demonstrated; keyboard/mobile/theme checks pass; type/lint/tests pass and deployable production packaging succeeds. Implementation exists, but these acceptance checks are not all complete.

## Phase 2 — Tasks, habits, recurring tasks and notes

Deliver authorized CRUD workflows, completion/check-in history, recurring-task rules, notes, ownership migrations, validation and real overview summaries for implemented features.

Acceptance: records persist across reloads; anonymous/cross-user operations are denied; invalid inputs and repeated submissions are handled; recurrence rules specify time-zone and duplicate-generation behavior; loading/empty/error states work; relevant unit/integration/browser tests pass. Define editing/deletion and recurrence semantics before implementation. Do not add reminders or calendar scope implicitly.

## Phase 3 — Calendar, reminders, analytics, drag-and-drop and customization

Deliver calendar views and scheduling, an explicitly chosen reminder mechanism, analytics derived from real records, accessible reordering and approved user preferences.

Acceptance: dates and time zones are consistent; reminder timing/retries avoid duplicates; analytics match known fixtures; drag-and-drop has keyboard alternatives and persists safely; customization respects light/dark accessibility and owner isolation. Delivery channels and scheduling infrastructure require explicit decisions.

## Phase 4 — PWA, offline support, notifications, testing, optimization and deployment

Deliver installable PWA behavior, a defined offline/synchronization strategy, consent-based notifications, expanded regression/security coverage, measured performance improvements and deployment/runbook documentation.

Acceptance: offline boundaries and conflict resolution are tested; cached private data cannot cross accounts and is handled on logout; notifications honor permission/revocation; agreed performance/accessibility targets are measured; CI and production packaging pass; environment/migration/recovery procedures are documented and deployment is explicitly approved.

Testing accompanies every phase; Phase 4 expands it rather than postponing correctness checks. Product details and acceptance thresholds should be agreed before each phase starts.
