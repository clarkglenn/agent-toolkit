---
name: git-merge
description: Merge a Git branch into another local branch, with optional publication and cleanup. Use when the user asks to merge branches locally.
---

# Merge a branch

1. Inspect `git status --short --branch`, `git branch -vv`, and `git remote -v`.
   Default to the current branch as source and the repository's default branch
   as target. Resolve ambiguous names and detached HEAD before switching.
   If the branches are identical or the source is already included, report it.
2. Start with a clean worktree. Preserve edits and use a stash only when
   authorized, recording its reference. Fetch the relevant remotes and compare
   each tracked branch with its upstream using
   `git rev-list --left-right --count LOCAL...UPSTREAM`.
   Resolve divergence, unpublished target commits, or missing source commits
   before proceeding. A local-only repository needs no remote steps.
3. Review `git log TARGET..SOURCE --oneline` and `git diff TARGET...SOURCE`.
   Switch to the target, fast-forward it to its fetched upstream if behind,
   and recheck the proposed changes against the updated target.
4. Follow the user or repository's merge policy. Use `git merge --ff-only SOURCE`
   for a fast-forward, `git merge --no-ff SOURCE` for a merge commit, or
   `git merge --squash SOURCE` and [agent-commit](../agent-commit/SKILL.md)
   for a single combined commit. If the strategy affects retained history and
   no policy settles it, clarify before merging. Verify conflict resolutions
   against both sides and run relevant project checks.
5. Push the target only when requested, without force. Delete a local or
   remote source branch only with explicit authorization for that branch
   and location, after the merge and any requested push succeed. Use
   `git branch -d` for local deletion. Check the remote tip before deletion
   so newer commits survive.
6. Verify the resulting history and status. Report the source, target,
   strategy, resulting SHA, checks, stash reference, and any remote actions.
