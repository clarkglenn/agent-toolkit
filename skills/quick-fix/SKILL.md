---
name: quick-fix
description: Apply and verify a small, well-defined fix on the current branch, such as a typo, an inverted condition, or an unused import.
---

# Make a focused fix

1. Find the affected entry point, read nearby code and instructions, and
   check local edits. Resolve ambiguity before touching an unrelated match.
2. Keep the edit to one concern. If the fix requires a design decision,
   changes a public contract, or crosses module boundaries, explain the impact
   and settle the scope before expanding it. Simple fixes need no planning files.
3. Follow local style and preserve surrounding changes. Reproduce the problem
   when practical, then check the corrected behavior through its normal entry
   point. Run focused tests and add regression coverage when existing checks
   would miss a likely recurrence.
4. Review the diff and report the change, verification, and any limits.
   Commit only when requested, using [agent-commit](../agent-commit/SKILL.md).
