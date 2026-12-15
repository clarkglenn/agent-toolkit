import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'agent-status',
  component: 'Pane',
  requestId: 'agent-status',
  props: {
    title: 'Agent status',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

test('a running command shows with its description until it ends', async ($, on) => {
  let release = (): void => undefined
  const held = new Promise<void>(resolve => {
    release = resolve
  })
  on('agent.list', () => ({ value: [] }))
  let reached = (): void => undefined
  const started = new Promise<void>(resolve => {
    reached = resolve
  })
  on('tool.call', async () => {
    reached()
    await held

    return { result: {} }
  })

  const ran = $.tool.call({
    tool: 'Bash',
    command: 'until ! pgrep -f seed; do sleep 5; done',
    description: 'Wait for the seed run',
  })
  await started

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /Wait for the seed run/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Bash: until ! pgrep/ })).toBeDefined()
    await ui.unmount()
  }

  release()
  await ran

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /Nothing is running/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Wait for the seed run/ })).toBeDefined()
  await ui.unmount()
})

test('the watch tool records what the session waits for and tails the log', async ($, on) => {
  on('agent.list', () => ({ value: [] }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('fs.stat', () => ({ value: { size: 12 } }))
  on('fs.read', () => ({ value: 'batch 1\nbatch 2' }))

  await $.tool.run({
    tool: 'mcp__agent-status__watch',
    tool_use_id: 't1',
    waiting_for: 'The seed run to finish.',
    log_file: '/tmp/seed.log',
  })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /The seed run to finish/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /batch 2/ })).toBeDefined()
  await ui.unmount()
})
