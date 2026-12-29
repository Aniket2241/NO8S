# Notes App Implementation Plan

This plan follows [`spec.md`](spec.md). Each numbered section is a phase. Every implementation step has a checkbox and a testable or reviewable “Done when” criterion. Complete the design prototype phase and receive approval before proceeding to CRUD.

## Phase 1: Project and test setup

- [ ] **Confirm the Vite baseline.** Keep the existing React + Vite structure and establish the development and production build commands.
  - **Done when:** The starter app starts and builds successfully; the commands and results are recorded.
  - **Blocked:** Vite reports ready, but both a separate `curl` request and a same-process fetch fail with `EACCES` when connecting to its local URL. The required HTTP response is not verified. `npm.cmd run build` and `npm.cmd run lint` pass.
- [x] **Set up Tailwind CSS.** Add and configure Tailwind for the current Vite setup.
  - **Done when:** A representative utility style renders in the app and the production build passes.
  - **Verified:** Installed `tailwindcss` and `@tailwindcss/vite`; Vite applies the plugin and `src/index.css` imports Tailwind. The production CSS contains the representative `.p-4` utility and `npm.cmd run build` passed.
- [x] **Set up linting.** Keep ESLint as the lint tool, configure it for app and test files, and add a convenient lint script if needed.
  - **Done when:** The lint command passes on the starter app and detects a deliberate lint violation in a temporary check.
  - **Verified:** `npm.cmd run lint` passed with the sample test included. An ESLint stdin probe correctly reported an unused-variable violation. `npm.cmd test` and `npm.cmd run build` passed.
- [x] **Set up Vitest and React Testing Library.** Add the test environment, DOM matchers, and a test script.
  - **Done when:** A sample component test passes under Vitest and lint accepts the test files.
  - **Verified:** `npm.cmd test` passes the React Testing Library sample under Vitest 5.1.2 with jsdom and jest-dom; `npm.cmd run lint` and `npm.cmd run build` pass.
- [x] **Review and install approved visual dependencies.** Include Motion, React Three Fiber, drei, and react-icons. Check package maintenance, package licenses, and any model/asset licenses before installation; request approval for packages before adding them.
  - **Done when:** Approved dependencies are recorded in `package.json` and `package-lock.json`, each has a documented purpose, and tests, lint, and build pass.
  - **Reviewed:** The installed packages are MIT-licensed and actively maintained. `react-icons` bundles icon families with separate licenses, including CC BY and CC BY-SA; use only individually reviewed MIT icon families. Node 24.19.0 is compatible with the installed Vitest and jsdom versions.
  - **Verified:** Motion, React Three Fiber, drei, and react-icons are recorded in `package.json` and `package-lock.json`; `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build` pass. No postprocessing package was installed.

## Phase 2: Visual direction and interactive design prototype

- [x] **Define the visual system.** Choose a bold color palette, animated gradient direction, expressive typography, spacing, and glass surfaces. Check readability over the background.
  - **Done when:** Design tokens or equivalent styles exist, contrast has been checked against WCAG 2.2 AA targets, and the direction is visible at mobile and desktop sizes.
  - **Verified:** Added ink/violet/lime/coral tokens, a slow animated gradient, expressive local system font stacks, and a responsive glass panel in `src/index.css` and `src/App.css`. Contrast ratios against the ink and surface backgrounds are 17.49:1 / 16.31:1 for primary text, 11.09:1 / 10.34:1 for muted text, and 16.58:1 for lime against ink. `npm.cmd test`, `npm.cmd run lint`, and `npm.cmd run build` pass.
- [x] **Prototype one sample card.** Show the glassmorphism treatment, readable title/content, cursor-following light, subtle 3D tilt, and always-visible red X at the top right. Include drag behavior: a drag must not open the editor, and tilt pauses during dragging.
  - **Done when:** Component checks verify the X's accessible name and that neither clicking X nor ending a drag opens the card; a visual review confirms text remains readable and tilt pauses during drag.
-  - **Verified:** Component tests check the X's accessible name, X click isolation, drag suppression, and tilt pause state. Desktop and 390 px mobile browser views confirm readable card content and no horizontal overflow. A live pointer move updated the card light/tilt; a live drag did not open the card. Card title, body, and red-X contrast ratios are 16.31:1, 8.86:1, and 5.69:1.
- [x] **Prototype the full-screen interactive background.** Make the lazy-loaded 3D background respond to pointer movement while remaining behind the UI and non-interactive.
  - **Done when:** A manual check confirms pointer response, no blocked clicks or covered text, and a static fallback appears if the scene cannot load.
  - **Verified:** The lazy scene rendered in Chrome and changed orientation after pointer movement. The live card-X click passed through the background layer, the 3D layer remained behind readable content, and browser inspection confirmed its wrapper and descendants have pointer events disabled. A component test confirms the static fallback appears when the scene throws. The scene is a separate lazy build chunk.
- [x] **Prototype the card/editor transition and delete effect.** Show a sample card expanding into an editor and closing back into its original grid position with a macOS-style spring transition. Also show confirmed deletion dissolving the sample card into particles.
  - **Done when:** Interaction checks confirm open/close in both directions, particle dissolve starts only after confirmation, reduced motion has a usable simplified transition, and the sample editor remains readable.
  - **Verified:** The sample card and read-only editor share a Motion layout ID with a spring transition. Escape and the window close button return to the card and restore focus. The accessible delete confirmation focuses its cancel control, traps Tab, closes with Escape, and returns focus. Delete confirmation alone starts a 22-particle dissolve; reduced motion skips particles and uses a short fade. Component tests cover open/close focus, cancel/confirm behavior, and reduced motion; a browser screenshot confirmed the editor remains readable.
- [x] **Present the prototype for approval.** Share the sample card, background, and open/close interaction for visual review before CRUD work starts.
  - **Done when:** The user has reviewed and approved the prototype; record any requested design changes here or in the spec before starting Phase 3.
  - **Approved:** The user approved the prototype on 2026-12-29. The user will run the Phase 2 review manually; no reviewer agent was started.

## Phase 3: Notes data, CRUD, search, and reorder

- [ ] **Define note operations and validation.** Use UUIDs and ISO timestamps; enforce trimmed, nonblank titles up to 100 characters and content up to 10,000 characters.
  - **Done when:** Unit tests cover trimming, blank and whitespace-only title rejection, both character limits, and timestamp creation/update behavior.
- [ ] **Add the storage module.** Keep async localStorage reads and writes in one module. Validate loaded note data and treat empty storage as an empty list.
  - **Done when:** Storage tests cover empty, valid, malformed, and invalid-position data plus the saved reduce-effects preference; failed reads/writes show errors and do not overwrite prior saved data.
- [ ] **Implement persisted card order.** Store a `position` for each note, load by saved position, preserve positions on edit, and place newly created notes at the start. Do not sort by `updatedAt`.
  - **Done when:** Unit tests verify initial order, drag reorder persistence after reload, new-note placement, and unchanged order after editing a note.
- [ ] **Build the responsive notes grid and states.** Use the approved Phase 2 card design and add loading, empty, and error states.
  - **Done when:** Component tests verify each state and render notes in saved order at desktop and mobile layout breakpoints.
- [ ] **Add search and the no-results state.** Filter by title and content, and show a distinct empty result message when a non-empty query has no matches.
  - **Done when:** Tests cover title matches, content matches, case-insensitive matching, clearing the query, no results, and reordering being disabled while search is active.
- [ ] **Build a reusable accessible dialog.** Establish shared dialog behavior before using it for delete confirmation and discard confirmation.
  - **Done when:** Tests verify accessible labeling, Escape to close, focus containment, and return of focus to the invoking control.
- [ ] **Create and edit notes.** Add the editor form, validation messages, and persistence for new and changed notes.
  - **Done when:** Tests create and edit notes, check validation and trimming, verify `updatedAt` changes without reordering, and verify persistence after reload.
- [ ] **Keep failed saves recoverable.** Leave the editor open with its current draft and show a clear error when saving fails.
  - **Done when:** A simulated storage failure test verifies the draft remains, the error is visible, and previously saved data is unchanged.
- [ ] **Handle unsaved changes.** Ask before discarding editor changes; preserve the draft if the user cancels.
  - **Done when:** Tests cover clean close, discard confirmation, canceling discard, Escape behavior, and keyboard access.
- [ ] **Delete notes with confirmation.** Use the reusable dialog from the X control; ensure the click does not bubble to the card open action.
  - **Done when:** Tests verify cancel preserves the note, confirm deletes it, and clicking X never opens the editor.
- [ ] **Add accessible drag-to-reorder.** Support pointer/touch dragging and a keyboard method to change order; persist every completed reorder.
  - **Done when:** Tests cover reordered state and persistence, keyboard reordering, non-drag controls, drag not opening a card, tilt pausing during drag, and reordering being disabled during search; a manual touch check confirms reorder is usable on mobile.
- [ ] **Add the saved reduce-effects toggle.** Save the user's preference through the storage module and apply it to motion, tilt, particles, and the 3D scene.
  - **Done when:** Tests verify the preference persists across reloads, enabling it lowers effects, and disabling it restores effects where automatic or system constraints do not require reduction.
- [ ] **Complete basic workflow coverage.** Exercise CRUD, search, order persistence, storage errors, and dialog behavior together.
  - **Done when:** The full test suite passes and covers the required keyboard and persistence paths.

## Phase 4: Motion and visual polish

- [ ] **Refine the approved prototype's spring physics and staggered entry.** Reuse the Phase 2 card/editor components and transition; tune spring response and stagger cards when the grid appears.
  - **Done when:** Tests verify animation states and reduced-motion variants; manual review confirms entry remains smooth with a large note list.
- [ ] **Refine the approved prototype's cursor lighting and card tilt.** Reuse the Phase 2 card component; tie its glass highlight and subtle tilt to pointer position, pause tilt while dragging, and disable hover-only effects for touch.
  - **Done when:** Interaction checks verify pointer response, touch usability, readable text, and no controls obscured by effects.
- [ ] **Refine the approved prototype's card-to-editor animation.** Reuse its shared layout transition so the selected card expands and returns to its original place, including after reordering.
  - **Done when:** Tests verify open and close state, and manual checks confirm the transition remains stable after reordering.
- [ ] **Refine the approved prototype's particle dissolve delete animation.** Reuse its particle effect and play it only after delete confirmation; provide a lower-cost non-particle exit.
  - **Done when:** Tests verify cancel causes no exit animation and confirm starts deletion; reduced-motion and weak-device checks verify a simpler exit.
- [ ] **Respect reduced motion and the saved reduce-effects toggle throughout.** Reduce or remove springs, stagger, tilt, background movement, and particles when the system setting or user toggle requires it.
  - **Done when:** Tests cover system reduced motion, saved preference, and a manual check confirms all note actions remain clear and usable.

## Phase 5: Full-screen 3D background and fallback

- [ ] **Refine the approved prototype's lazy-loaded interactive 3D background.** Reuse its scene component and evolve it into the full-screen pointer-reactive background, loaded independently from the notes UI.
  - **Done when:** A test confirms notes render without waiting for 3D, and manual pointer checks confirm the scene never captures clicks or covers text.
- [ ] **Add automatic low-effects detection and weak-device fallbacks.** Automatically reduce effects when the system requests reduced motion, WebGL is unavailable or fails, or reported `deviceMemory` is at most 4 GB or `hardwareConcurrency` is at most 4. Missing capability values alone do not trigger low-effects mode. Show when hardware heuristics caused the mode and let users override that heuristic; system reduced motion and WebGL failures cannot be overridden.
  - **Done when:** Tests cover each automatic trigger, absent capability values, the hardware-heuristic override, and non-overridable system/WebGL conditions; manual checks confirm notes remain usable in fallbacks.
- [ ] **Tune scene performance.** Limit expensive effects and avoid external scripts, fonts, or assets unless separately approved.
  - **Done when:** Manual checks on a low-capability device or throttled profile confirm the UI remains responsive and readable.

## Phase 6: Final verification

- [ ] **Check WCAG 2.2 AA accessibility.** Review contrast, keyboard use, focus visibility and management, labels, drag alternatives, and responsive use.
  - **Done when:** Automated accessibility checks and documented manual keyboard/visual checks show no known WCAG 2.2 AA blockers.
- [ ] **Verify against `spec.md`.** Run the complete test, lint, and build commands and check every v1 requirement, including order persistence, save failure recovery, reduced motion, and weak-device fallback.
  - **Done when:** Tests, lint, and build pass and a requirement-by-requirement checklist confirms the implementation matches the spec.

## Dependency proposals and rationale

- **Tailwind CSS:** the specified utility-based styling system.
- **`@tailwindcss/vite`:** integrates Tailwind CSS with the Vite build and dev server.
- **Motion:** spring/layout transitions, staggered entry, drag/reorder interactions, and reduced-motion support.
- **React Three Fiber and drei:** the full-screen 3D scene and its scene helpers.
- **react-icons:** the requested icon set and interface controls.
- **Vitest and React Testing Library:** unit and component behavior tests.
- **`@testing-library/dom`:** DOM query and event support used by React Testing Library.
- **`@testing-library/jest-dom`:** readable DOM assertions in component tests.
- **jsdom:** browser-like DOM environment for Vitest component tests.
- **Proposed extra: `@react-three/postprocessing`:** optional bloom and other restrained scene effects for the atmospheric background. Review its maintenance, dependency weight, and license before approval; omit it if the prototype can achieve the visual result without it.
- **No separate gesture or particle package is proposed yet:** Motion covers card dragging/reordering, and the dissolve can be built within the existing 3D layer. Revisit only if the prototype shows a concrete gap.
