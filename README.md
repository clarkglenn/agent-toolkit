# Agent Toolkit

Shared skills and agents for Codex and Claude Code. Skillshare links a single
checkout into both tools. The project workflow takes an idea through planning,
executable tests, implementation and review.

## Start a project

Run these in the project you want to work on. Each step reads the previous
step's output. Start at the first one you need.

| Goal | Codex | Claude Code |
| --- | --- | --- |
| Set up the project and its private catalog | `$toolkit-init` | `/toolkit-init` |
| Define the problem and scope | `$explore` | `/explore` |
| Decide how the solution should work | `$design` | `/design` |
| Turn the design into stories, tasks and tests | `$planout` | `/planout` |
| Build, review and commit passing tasks | `$build-loop` | `/build-loop` |
| Document the result | `$document` | `/document` |

For example, after setup and design, run `$planout` in Codex or `/planout` in
Claude Code. Use `spec` to regenerate tests from existing stories. For a small,
standalone correction, start with `quick-fix`.

The [catalog helper](skills/toolkit-init/scripts/catalog.py) keeps plans under
`~/.local/share/clarkglenn-agent/catalogs/` so existing projects retain their
notes after the rename. Linked worktrees share a catalog. Separate clones get
their own. Project instructions and generated tests can still live in Git.

## Install with Skillshare

For a new setup, install [Skillshare](https://github.com/runkids/skillshare)
and clone this repository.

```sh
git clone https://github.com/clarkglenn/agent-toolkit.git ~/vcs/agent-toolkit
mkdir -p ~/.config/skillshare
cp -n ~/vcs/agent-toolkit/examples/skillshare.yaml ~/.config/skillshare/config.yaml
```

If you already use Skillshare, merge the relevant entries from the
[example configuration](examples/skillshare.yaml) into your global config.
Keep any existing checkout path and adjust the example paths to match.
The example uses this checkout as the global source for skills and agents.
Preview the changes, especially if you already have other sources or targets.

```sh
skillshare sync -g --all --dry-run
skillshare sync -g --all
```

Open a new session in either tool. To update, run `git pull --ff-only` in the
checkout and sync again. Merge mode preserves local overrides. Check the sync
warnings if a skill still shows an older version.

If Skillshare warns that Claude's skill listing exceeds its budget, Claude
can omit some descriptions. You can still call skills by name. Run
`skillshare analyze claude -g` to see the estimate before adjusting the
[listing budget](skills/skillshare/references/targets.md#skill-listing-limit).

Already using `coding-agents`? Keep the directory and Skillshare paths in place.
Run `git remote set-url origin https://github.com/clarkglenn/agent-toolkit.git`
in that checkout. This repo also includes the former `clarkglenn-agent`
workflows. Use `agent-commit` for the old `git-commit` command.

## Find a skill

| Task | Skills |
| --- | --- |
| Plan and deliver | [toolkit-init](skills/toolkit-init/SKILL.md), [explore](skills/explore/SKILL.md), [design](skills/design/SKILL.md), [user-stories](skills/user-stories/SKILL.md), [planout](skills/planout/SKILL.md), [spec](skills/spec/SKILL.md), [tdd-specs](skills/tdd-specs/SKILL.md), [build-loop](skills/build-loop/SKILL.md), [document](skills/document/SKILL.md), [quick-fix](skills/quick-fix/SKILL.md) |
| Work with Git and GitHub | [github](skills/github/SKILL.md), [git-remote](skills/git-remote/SKILL.md), [git-issue](skills/git-issue/SKILL.md), [agent-commit](skills/agent-commit/SKILL.md), [agent-commit-push](skills/agent-commit-push/SKILL.md), [git-pr](skills/git-pr/SKILL.md), [git-merge](skills/git-merge/SKILL.md), [gitignore](skills/gitignore/SKILL.md) |
| Design and write code | [csharp-best-practices](skills/csharp-best-practices/SKILL.md), [dotnet-api](skills/dotnet-api/SKILL.md), [design-principles](skills/design-principles/SKILL.md), [solid-principles](skills/solid-principles/SKILL.md), [gof-patterns](skills/gof-patterns/SKILL.md), [excalidraw](skills/excalidraw/SKILL.md) |
| Review security | [review-security](skills/review-security/SKILL.md), [security-web](skills/security-web/SKILL.md) |
| Configure projects and tools | [project-setup](skills/project-setup/SKILL.md), [apm-package](skills/apm-package/SKILL.md), [skillshare](skills/skillshare/SKILL.md), [load](skills/load/SKILL.md) |
| Coordinate agents | [agent-teams](skills/agent-teams/SKILL.md), [gg-mode](skills/gg-mode/SKILL.md), [poteto-mode](skills/poteto-mode/SKILL.md) |

[Builder](agents/builder.md) implements a task and [reviewer](agents/reviewer.md)
checks it during `build-loop`. Ask the host to delegate an independent audit to
[security-reviewer](agents/security-reviewer.md) with a fresh context and a
specific scope.

The [templates](skills/.skillignore) stay disabled. [Personal instructions](instructions/)
and [optional plugins](plugins/) are separate from the example setup. The plugin
marketplace keeps its `coding-agents` identifier for existing installations.

## Maintain the toolkit

Use Python 3.9 or later and Git. Edit agent definitions in [agents/](agents/).
Regenerate [Codex roles](codex-agents/) after editing an agent.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install PyYAML
.venv/bin/python scripts/render-codex-agents.py
.venv/bin/python scripts/verify.py
```

Verification checks skill and agent definitions, generated roles and private
catalog behavior. With Skillshare on PATH it also tests the example configuration
in a temporary home directory.
