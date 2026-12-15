export type RunningCall = {
  id: string
  tool: string
  what: string
  detail?: string
  startedAt: number
  agentId?: string
}

export type FinishedCall = {
  what: string
  tookMs: number
  hasFailed: boolean
}

export type Activity = {
  now: number
  running: RunningCall[]
  finished: FinishedCall[]
  waitingFor?: string
  logFile?: string
  logTail: string[]
}

declare module 'claude-code' {
  interface PluginState {
    'agent-status': { activity: Shaped<Activity> }
  }
}
