# Agent Status for Claude Code

A Claude Code mod that adds a pane beside the chat showing what the session
is doing right now. Use it when a long-running command or wait gives too
little status.

The pane shows:

- **Running now**: each tool call in flight, with elapsed time, its
  description and the first line of the command.
- **Subagents**: each running subagent with elapsed time and its latest
  progress summary.
- **Waiting for**: one sentence the agent records before a long wait.
- **Log tail**: the last 8 lines of a log file the agent names, refreshed
  every second.
- **Just finished**: the last 5 calls with their duration.

## Use

Type `/agent-status` to open the pane, or ask the agent for a status pane.
The mod registers a `watch` tool. Its description tells the agent to call it
before a command or wait that may run for more than a minute, with what it
waits for and the log file to tail.

A mod cannot read the live output of a foreground shell command. The pane
shows output only for a log file the agent names. A pane the agent opens on
its own waits undrawn below 144 terminal columns. The slash command opens it
at any width.

## Setup

Install the mod from this repository's marketplace, at the prompt of a
terminal session:

```
/plugin install agent-status --marketplace clarkglenn/agent-toolkit
```

Or load it from a checkout for one session:

```sh
claude --plugin-dir /absolute/path/to/plugins/agent-status
```

To load it in every session, add the same absolute path to
`CLAUDE_CODE_PLUGIN_DIRS` in the `env` block of `~/.claude/settings.json`.

## Check

```sh
claude plugin validate plugins/agent-status
claude plugin test plugins/agent-status
```
