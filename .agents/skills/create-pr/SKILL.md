---
name: create-pr
description: Use when asked to create or open a pull request. Checks, commits, pushes a branch and opens a PR. Not for implementing features or merging.
---

# Create a pull request

## Process
1. Run git status and review the full diff against main.
2. If on main, create a branch such as feat/delete-note or fix/search.
3. Run the test, lint and build scripts. Stop if any fail.
4. Check the diff and commits for secrets, .env files, debug logs and unrelated changes.
5. Commit with a clear message, such as "feat: add note search".
6. Show me the branch, files, commit message and PR text. Wait for my approval.
7. Push the branch and open the PR with gh pr create.
8. Share the PR link.

## PR description
- What changed and why
- How to test it
- Screenshots or a recording needed for UI changes (list what I should capture)
- Security or dependency changes
- Known limitations

## DON'T
- Don't push directly to main or force push.
- Don't merge or approve the PR.
- Don't use git add . without reviewing what it includes.
- Don't include secrets or private data in commits or PR text.
- Don't claim a check passed unless you ran it.
- Don't bypass git hooks with --no-verify.