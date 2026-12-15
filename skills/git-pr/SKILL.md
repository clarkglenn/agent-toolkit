---
name: git-pr
description: Draft or open a GitHub pull request for a branch. Use when the user wants a PR title, description, or a new pull request.
---

# Draft or open a pull request

1. Check `git status --short --branch` and `git remote -v`. Identify the head
   branch, destination repository, and requested base. Default to the
   repository's default branch. For forks, distinguish the head remote from
   the upstream repository.
2. Inspect all commits with `git log BASE..HEAD --oneline` and the combined
   change with `git diff BASE...HEAD`, using the actual base ref. Refresh the
   base before publishing. Flag unrelated commits or requested work that is
   still uncommitted. Keep unrelated local edits out of the PR.
3. Follow the repository template or [GitHub conventions](../github/SKILL.md).
   Explain the outcome, reason, and material risks. Separate checks already
   run from reviewer steps. Use `Closes #N` only for issues the PR resolves.
   Exclude secrets, local paths, and private catalog details.
4. For a writing request, return the draft. To open a PR, verify the active
   account, check for an existing PR for this head and base, and ensure the
   intended commits are on the head remote. Push only the requested branch
   to its verified destination. Never force-push or publish the default branch
   as a feature branch.
5. Save the Markdown body to a temporary file. Run
   `gh pr create --repo OWNER/REPO --base BASE --head HEAD_BRANCH --title "TITLE" --body-file FILE`.
   Use `USER:BRANCH` for a personal fork and `--draft` when requested.
   Verify the head and base with `gh pr view` and return the PR URL.
