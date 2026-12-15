# Working on Agent Toolkit

- Keep shared skills under `skills/<name>/SKILL.md`. The directory and frontmatter
  names must match. Group skills by purpose in the README and keep paths stable
  for Skillshare. Check `skills/.skillignore` before enabling a template.
- Use `$name` for Codex and `/name` for Claude Code in examples and handoffs.
  Keep both hosts' instructions in the same skill.
- Edit `agents/*.md` and regenerate the Codex TOML files with
  `python3 scripts/render-codex-agents.py`. Keep Claude model names out of Codex.
- Keep project notes outside Git. Resolve the catalog through
  `skills/toolkit-init/scripts/catalog.py`. Its existing storage path preserves
  earlier projects across repository renames.
- Keep optional personal defaults in `instructions/`. The root AGENTS.md and
  CLAUDE.md apply only to work on this toolkit.
- Run `python3 scripts/verify.py` with PyYAML installed. For sync changes, also
  run the Skillshare integration test with Skillshare on PATH. Preview changes
  to a live setup before syncing and preserve local overrides.
