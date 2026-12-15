import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Activity, RunningCall } from '../types'

const PANE = 'agent-status'
const TITLE = 'Agent status'
const WATCH_TOOL = 'mcp__agent-status__watch'
const TICK_MS = 1000
const TAIL_BYTES = 8192
const TAIL_LINES = 8
const FINISHED_KEPT = 5
const EMPTY: Activity = { now: 0, running: [], finished: [], logTail: [] }

const activity = atom(
  { plugin: 'agent-status', key: 'activity' } as const,
  EMPTY,
  { shape: 'activity-1' },
)

const elapsed = (ms: number): string => {
  const seconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(seconds / 60)
  if (minutes < 1) return `${seconds}s`
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`

  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

const firstLine = (text: string): string => text.trim().split('\n', 1)[0] ?? ''

const textOf = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined

const describeCall = (
  tool: string,
  input: Record<string, unknown>,
): Pick<RunningCall, 'what' | 'detail'> => {
  const command = textOf(input.command)
  const said = textOf(input.description)
  const target = textOf(input.file_path) ?? textOf(input.pattern) ?? textOf(input.url)
  const detail = command === undefined ? target : firstLine(command)

  return { what: said ?? detail ?? tool, detail: said === undefined ? undefined : detail }
}

const readTail = async ($: EngineInterface, path: string): Promise<string[]> => {
  try {
    const { size } = await $.fs.stat(path)
    const offset = Math.max(0, size - TAIL_BYTES)
    const text = await $.fs.read(path, { offset, length: size - offset })

    return text.trimEnd().split('\n').slice(-TAIL_LINES)
  } catch {
    return [`Cannot read ${path} yet.`]
  }
}

const isPaneShown = async ($: EngineInterface): Promise<boolean> =>
  (await $.ui.panes()).some(pane => pane.id === PANE && pane.isShown)

const tick = async ($: EngineInterface): Promise<void> => {
  const { running, logFile } = await read($, activity)
  if (running.length === 0 && logFile === undefined) return
  if (!(await isPaneShown($))) return

  const logTail = logFile === undefined ? [] : await readTail($, logFile)
  await update($, activity, current => ({ ...current, now: Date.now(), logTail }))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await update($, activity, current => ({ ...current, running: [] }))
    await $.command.register({
      name: 'agent-status',
      description: 'Show what this session is running right now in a pane',
    })
    await $.tool.register({
      name: 'watch',
      description:
        'Opens or updates the Agent status pane beside the chat. The pane shows the running commands and subagents of this session with elapsed time, what the session is waiting for, and a live tail of a log file. Call it when the user asks for a status pane, and before you start a command or wait that may run for more than a minute: say what you are waiting for, and name the log file when the output goes to one.',
      inputSchema: {
        type: 'object',
        properties: {
          waiting_for: {
            type: 'string',
            description: 'One sentence on what the session waits for and what happens next.',
          },
          log_file: {
            type: 'string',
            description: 'Absolute path of a text file whose last lines the pane shows live.',
          },
        },
        additionalProperties: false,
      },
      isDeferred: false,
    })
    $.clock.every(TICK_MS, () => {
      void tick($).catch(() => undefined)
    })

    return next(e)
  })

  on('command.run', { command: 'agent-status' }, async $ => {
    const opened = await $.ui.open({ id: PANE, title: TITLE })

    return { text: opened.isPlaced ? 'Agent status pane opened.' : opened.reason }
  })

  on('tool.run', { tool: WATCH_TOOL }, async ($, e) => {
    const input = e as Record<string, unknown>
    const waitingFor = textOf(input.waiting_for)
    const logFile = textOf(input.log_file)
    const logTail = logFile === undefined ? [] : await readTail($, logFile)

    await update($, activity, current => ({
      ...current,
      now: Date.now(),
      waitingFor,
      logFile,
      logTail,
    }))
    const opened = await $.ui.open({ id: PANE, title: TITLE })
    const text = opened.isPlaced
      ? 'Agent status pane is showing.'
      : `Agent status is recorded, but the pane waits for room (${opened.reason}). The user can type /agent-status to open it.`

    return { result: text }
  })

  on('tool.call', async ($, e, next) => {
    const tool = String(e.tool)
    if (tool === WATCH_TOOL) return next(e)

    const startedAt = Date.now()
    const call: RunningCall = {
      id: e.tool_use_id,
      tool,
      ...describeCall(tool, e as Record<string, unknown>),
      startedAt,
      agentId: e.agentId,
    }
    await update($, activity, current => ({
      ...current,
      now: startedAt,
      running: [...current.running, call],
    }))

    let hasFailed = true
    try {
      const ran = await next(e)
      hasFailed = ran.deny !== undefined || ran.isError === true

      return ran
    } finally {
      const endedAt = Date.now()
      await update($, activity, current => ({
        ...current,
        now: endedAt,
        running: current.running.filter(one => one.id !== call.id),
        finished: [
          ...current.finished,
          { what: call.what, tookMs: endedAt - startedAt, hasFailed },
        ].slice(-FINISHED_KEPT),
      }))
    }
  }).catch((_, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text } = $.ui.resolve(e)
    const { now, running, finished, waitingFor, logFile, logTail } = await read($, activity)
    const agents = (await $.agent.list()).filter(agent => agent.taskStatus === 'running')

    return (
      <Box flexDirection="column">
        {waitingFor !== undefined && (
          <Box flexDirection="column" marginBottom={1}>
            <Text bold>Waiting for</Text>
            <Text>{waitingFor}</Text>
          </Box>
        )}

        <Box flexDirection="column" marginBottom={1}>
          <Text bold>Running now</Text>
          {running.length === 0 && <Text dimColor>Nothing is running.</Text>}
          {running.map(call => (
            <Box flexDirection="column">
              <Text wrap="truncate-end">
                <Text color="claude">{elapsed(now - call.startedAt).padStart(7)}</Text>{' '}
                {call.what}
                {call.agentId !== undefined && <Text dimColor> (subagent)</Text>}
              </Text>
              {call.detail !== undefined && (
                <Text dimColor wrap="truncate-end">
                  {' '.repeat(8)}
                  {call.tool}: {call.detail}
                </Text>
              )}
            </Box>
          ))}
        </Box>

        {agents.length > 0 && (
          <Box flexDirection="column" marginBottom={1}>
            <Text bold>Subagents</Text>
            {agents.map(agent => (
              <Text wrap="truncate-end">
                <Text color="claude">
                  {elapsed(Date.now() - agent.startTime).padStart(7)}
                </Text>{' '}
                {agent.name ?? agent.type}: {firstLine(agent.label)}
              </Text>
            ))}
          </Box>
        )}

        {logFile !== undefined && (
          <Box flexDirection="column" marginBottom={1}>
            <Text bold wrap="truncate-end">
              Log tail: {logFile}
            </Text>
            {logTail.map(line => (
              <Text dimColor wrap="truncate-end">
                {line}
              </Text>
            ))}
          </Box>
        )}

        {finished.length > 0 && (
          <Box flexDirection="column">
            <Text bold>Just finished</Text>
            {[...finished].reverse().map(call => (
              <Text dimColor wrap="truncate-end">
                {elapsed(call.tookMs).padStart(7)} {call.hasFailed ? 'failed ' : ''}
                {call.what}
              </Text>
            ))}
          </Box>
        )}
      </Box>
    )
  })
}
