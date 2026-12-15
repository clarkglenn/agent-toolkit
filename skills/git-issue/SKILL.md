---
name: git-issue
description: Draft or open a GitHub issue from a bug report, feature request, or short topic. Use when the user asks to write or file an issue.
---

# Draft or open an issue

1. Identify the target repository and inspect its issue templates. Use the
   [GitHub conventions](../github/SKILL.md) when the project has no template.
2. Write an imperative title and explain the impact. For a bug, include the
   reproduction steps, expected behavior, and observed result when known.
   Derive checkable acceptance criteria from the request and available evidence.
   Ask about missing details only when they materially affect the outcome.
3. Link relevant published issues. Keep secrets, private planning notes, and
   local paths out of the title and body. For a draft, return the text here.
4. To file the issue, verify the active account with `gh auth status` and the
   destination with `gh repo view OWNER/REPO`. Check for an existing report,
   especially after an interrupted request. Use only requested labels,
   assignees, and milestones.
5. Write the Markdown body to a temporary file. Run
   `gh issue create --repo OWNER/REPO --title "TITLE" --body-file FILE`
   with the selected options and return the issue URL.
