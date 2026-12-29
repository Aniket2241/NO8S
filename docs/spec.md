# Notes App Spec (Frontend)

## Goal

Build a fast, usable notes app with visual impact as a top priority. The experience should feel expressive and tactile while keeping note text readable and everyday actions straightforward.

## Features (v1)

- Create, view, edit, and delete notes
- Show notes as cards in a responsive grid
- Search notes by title and content, with a distinct no-results state
- Drag cards to reorder them; persist the chosen order across reloads
- Empty, loading, and error states

## Out of scope

- Backend and database (a later phase)
- Login and sharing
- Rich text

## Tech stack

- Frontend: React (Vite), JavaScript, and Tailwind CSS
- Animation and interaction: Motion (formerly Framer Motion)
- 3D: React Three Fiber and drei
- Icons: react-icons
- Additional packages may be proposed in the plan with a reason and must be approved before installation.

## Visual direction

- Use a bold theme with animated gradients and expressive typography.
- Use glassmorphism note cards with readable, high-contrast text.
- Give cards a subtle 3D tilt and a light highlight that follows the cursor.
- Render a full-screen interactive 3D background that reacts to mouse movement. The background must sit behind the app, never intercept clicks, and never obscure controls or note text.
- Use spring physics for tactile transitions and staggered card entry.
- Make the open/close transition between a note card and the editor feel like a macOS window expanding and returning to the grid.
- Make confirmed deletion visually striking: dissolve the card into particles, with a simpler exit animation when particles are disabled.

## UI behavior

- Cards use a responsive grid. Dragging a card reorders the notes; the saved dragged order is authoritative and replaces sorting by most recently updated. New notes appear at the start of the saved order. Editing a note updates `updatedAt` but does not change its position.
- Note cards have a round red close button with an X at the top right, styled like macOS/Ubuntu window controls. The X is always visible.
- Clicking the X opens a confirmation dialog. Confirming deletes the note and starts the delete animation. Canceling leaves the note unchanged.
- Clicking a card opens it in the editor with the shared card-to-editor transition. Closing the editor reverses the transition.
- Clicking the X must not open the card editor.
- Dragging a card must not open the card editor when the drag ends.
- Pause card tilt while a card is being dragged. Disable reordering while a search query is active.
- Ask before discarding unsaved editor changes when closing the editor or otherwise leaving an edited note.
- Search filters title and content. Show a clear no-results state when a non-empty query has no matches.
- If saving fails, keep the editor open with its draft and show a clear error. Do not overwrite saved data after a storage error.

## Performance and accessibility

- Lazy-load the 3D background so the notes interface is usable before it finishes loading.
- Provide a simpler static or low-cost fallback for weak devices, missing WebGL, or 3D load failure.
- Add a user-facing "Reduce effects" toggle and save its setting across reloads. Reduced effects can also turn on automatically when the system requests reduced motion, when WebGL is missing or fails, or when the browser reports `deviceMemory <= 4` GB or `hardwareConcurrency <= 4` logical cores. If a browser does not report a capability value, do not treat that missing value alone as a weak-device signal.
- A saved manual preference can enable reduced effects at any time. It cannot disable the system reduced-motion preference or restore 3D effects when WebGL is unavailable or has failed. When hardware heuristics trigger reduced effects, explain the automatic state and allow the user to turn effects back on.
- Provide a reduced-motion experience: turn off or reduce background movement, tilt, stagger, spring transitions, and particle effects while preserving clear state changes and usable controls.
- Keep text readable over the glass cards and animated background; maintain WCAG 2.2 AA contrast.
- All buttons and drag/reorder actions must be keyboard accessible and have accessible labels. Provide a keyboard method to change note order.
- Dialogs close with Escape, keep focus inside while open, and return focus to the control that opened them when closed.
- Layout works on mobile and desktop; touch users can reorder cards without relying on hover.
- Keep animation work smooth, favoring transform and opacity for DOM transitions.

## Data model

Each note:

- `id`: UUID
- `title`: string, required, max 100 characters
- `content`: string, may be empty, max 10,000 characters
- `createdAt`, `updatedAt`: ISO date strings
- `position`: integer used to persist the user's card order

## Data storage

- Save notes in the browser's localStorage.
- Save the user's "Reduce effects" preference in localStorage through the same storage module.
- Keep all reading and writing in one module with async functions so storage can be replaced later without changing components.
- Validate the shape of loaded data, including `position`.
- If storage is empty, show the empty state. If it is unreadable or full, show an error and do not overwrite saved data.
- Persist reorder operations. Load notes in saved `position` order; do not re-sort them by `updatedAt`.
- Persist edits without changing a note's position. Insert newly created notes at the start and persist the resulting order.

## Rules

- Trim surrounding whitespace from titles before saving. A blank or whitespace-only title is invalid.
- Validate title and content in the form and show clear error messages.
- Treat user input and localStorage values as untrusted; do not render note content as HTML.

## Done when

- All v1 features work and notes, including their dragged order, survive a page reload.
- Tests pass for creating, editing, deleting, searching, and reordering notes, plus save failures and dialog behavior.
- The design prototype is approved before CRUD implementation proceeds.
- The app remains usable with reduced motion and the simpler low-device fallback.
- The reduce-effects preference persists across reloads and automatic low-effects behavior follows the defined triggers.
- The final implementation is checked against WCAG 2.2 AA and this spec.

## Later ideas (do not build yet)

- None specified.
