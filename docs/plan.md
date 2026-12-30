# Implementation plan

The requirements live in [`spec.md`](spec.md). This file tracks implementation progress; keep each unchecked step focused and complete it before moving on. The Phase 2 design prototype was approved on 2026-12-29.

## Phase 1 — Foundation

- [x] Confirm the Vite starter app starts and builds. The dev server returned HTTP 200; tests, lint, and build passed.
- [x] Configure Tailwind, linting, Vitest, and React Testing Library.
- [x] Add the approved visual dependencies: Motion, React Three Fiber, drei, and react-icons. No extra postprocessing package was added.

## Phase 2 — Approved design prototype

- [x] Establish the visual system and verify contrast and responsive layout.
- [x] Prototype the note card, drag behavior, lazy 3D background with fallback, editor transition, and confirmed-delete effect.
- [x] Present the prototype. User approved it on 2026-12-29; the user planned to handle the phase review manually.

## Phase 3 — Notes and core behavior

**Complete (2026-12-30).** The user chose to leave the review finding about stricter ISO timestamp validation unresolved.

- [x] Add note validation and async local storage, including stored-data validation and clear storage errors. Tests cover validation limits, timestamps, empty/valid/malformed data, and read/write failures.
- [x] Build the notes grid with loading, empty, and error states; surface storage errors in the UI; add create, edit, delete, and discard-change flows. Component tests cover validation, saved edits, failed writes, delete confirmation, and discard confirmation.
- [x] Add case-insensitive title/content search, a no-results state, persisted drag and keyboard reordering, and disable reordering during search. Tests cover matching, clearing, no results, both reorder methods, and failed order saves.
- [x] Persist the reduce-effects preference in the storage module and cover core workflows and failures. Tests cover preference persistence, invalid/read/write failures, and system reduced-motion behavior.

## Phase 4 — Motion and 3D behavior

**Complete (2026-12-30).** The Phase 4 review findings were fixed and the reviewer found no remaining confirmed issues.

- [x] Refine card motion, transitions, pointer effects, and delete animation while honoring reduced motion. Added spring tilt and pointer lighting, shared card/editor layout IDs, and a particle dissolve on confirmed delete; reduced effects disables tilt and particles.
- [x] Complete the lazy 3D background and automatic low-effects behavior, including weak-device and WebGL fallbacks. Devices reporting `deviceMemory <= 4` GB or `hardwareConcurrency <= 4` cores start with reduced effects; users can turn effects back on. Missing WebGL, a scene error, or context loss switches to the static background and locks reduced effects on.

## Phase 5 — Final review

- [ ] Check the implementation against `spec.md`, including accessibility, responsive use, keyboard behavior, and saved data.
- [ ] Run tests, lint, build, and audit; resolve implementation failures and record any audit findings.

## Dependencies

Dependencies are listed in `package.json` and `package-lock.json`. Ask before adding any package; check its maintenance and license first. Do not add optional visual packages without a demonstrated need.
