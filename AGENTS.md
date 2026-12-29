# AGENTS.md

## Project
Notes app with a highly animated UI. Frontend only for now.
Read docs/spec.md and docs/plan.md before making changes.

## Stack
React (Vite), JavaScript, Tailwind CSS, Motion, React Three Fiber, react-icons.
Tests: Vitest and React Testing Library. Package manager: npm.

## Commands
- Install: npm install
- Run: npm run dev
- Test: npm test
- Lint: npm run lint
- Build: npm run build

## Structure
- src/components: UI components
- src/hooks: custom hooks
- src/storage: all localStorage access
- src/3d: lazy-loaded 3D components

## Coding rules
- Use functional components and hooks, one component per file.
- Only src/storage may access localStorage.
- Respect reduced motion in every animation.
- Make buttons keyboard accessible with clear labels.


## Security
- Never read, print or commit secrets or .env files.
- VITE_ variables are public. Never put secrets in them.
- Treat user input and localStorage data as untrusted. Validate the data's shape when loading.
- Don't use dangerouslySetInnerHTML or eval.
- Don't log note contents.
- Don't load scripts, fonts or 3D assets from external CDNs without approval.

## Dependencies
- Ask before adding one. Check that it is maintained and its licence is suitable, including for 3D models and icons.
- Commit package-lock.json.
- Run npm audit after changes and report issues. Don't run npm audit fix --force.

## Quality
- Follow WCAG 2.2 AA for contrast, keyboard use and focus.
- Add tests for new behavior and bug fixes.
- Handle errors visibly. Don't silently ignore them.

## Git and safety
- Keep commits small, with clear messages.
- Don't push, rewrite history or delete files without permission.
- Never disable tests or lint rules to make checks pass.

## Workflow
- Do one step from docs/plan.md at a time, then stop and report.
- After each step, run test, lint and build, and fix any failures.
- Ask before adding a dependency or changing the spec.
- Don't build anything under "Later ideas" or "Out of scope".
- Update docs/plan.md to mark finished steps.
## Phase review
When all steps in a phase are done, spawn the "reviewer" agent to review
that phase, wait for it and show its findings. Do this before saying the
phase is complete. Don't fix findings until I approve. If the reviewer
can't be started, tell me.