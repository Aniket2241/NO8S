# Repository guidance

## Project

Frontend notes app built with React, Vite, JavaScript, Tailwind CSS, Motion, React Three Fiber, drei, and react-icons. Read `docs/spec.md` for product requirements and `docs/plan.md` for current progress before changing the app.

## Development

- Use functional React components and hooks. Keep components in `src/components`, hooks in `src/hooks`, storage access in `src/storage`, and lazy 3D code in `src/3d`.
- Only `src/storage` may access localStorage. Validate stored data before using it.
- Respect reduced motion, keyboard access, visible focus, and readable contrast.
- Treat note text as untrusted. Do not use `dangerouslySetInnerHTML` or `eval`, and do not log note contents.
- Do not load external scripts, fonts, or 3D assets without approval.
- Ask before adding dependencies or changing the spec. Check maintenance and licensing before proposing a dependency.
- Never read, print, or commit secrets or `.env` files. `VITE_` variables are public.

## Workflow

- Work on one unchecked plan step at a time, then report the result and update `docs/plan.md`.
- Add tests for behavior changes. Run `npm test`, `npm run lint`, and `npm run build` after an implementation step. Run `npm audit` and report findings.
- Do not disable checks to get a passing result. Do not push, rewrite history, or delete files without permission.
- When a plan phase is complete, request a reviewer-agent review, wait for its findings, and report them before calling the phase complete. Do not fix review findings until the user approves.

## Commands

- `npm run dev` — start the app
- `npm test` — run tests
- `npm run lint` — lint source
- `npm run build` — production build
