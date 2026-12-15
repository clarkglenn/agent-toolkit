---
name: git-remote
description: Set up a GitHub remote for an existing local project. Use when the user asks to connect a repository to GitHub or create its first GitHub remote.
---

# Set up a GitHub remote

1. Inspect the repository, current branch, remotes, and existing project
   documentation. Check `gh auth status`. Resolve the intended owner, name,
   remote name, and visibility. Ask if a new repository's visibility is unclear.
   Preserve existing remotes unless the user requests a change.
2. Check `gh repo view OWNER/REPO` before creating anything. If it exists,
   verify ownership and history before linking it with `git remote add NAME URL`.
   Reuse a matching remote. Resolve authentication or access errors before
   treating a repository as missing.
3. For a new repository, use `gh repo create OWNER/REPO --source . --remote NAME`
   with the chosen visibility flag and a description grounded in the project.
   When preparing a public launch, check that the README explains purpose,
   setup, and a working example. Preserve existing license terms. Add a
   license, contributing guide, security policy, or issue templates within
   the requested scope, using confirmed terms and contact details.
4. Before an authorized first push, inspect outgoing history for secrets,
   private planning files, and unrelated changes. Apply
   [agent-commit](../agent-commit/SKILL.md) for requested commits. Check the
   remote refs and push only the intended branch with
   `git push --set-upstream NAME BRANCH`. Preserve existing remote history.
5. Verify the URL, owner, and visibility with `gh repo view`. If pushed,
   compare the published branch tip with the local commit. Report the URL
   and any remaining setup. On retry, resume from the verified remote state.
