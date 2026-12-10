import fsp from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'pathe'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupOptionsRPC } from '../src/server-rpc/options'

function fakeContext() {
  return {
    nuxt: {
      options: { rootDir: '/mock/clear-options-root' },
      callHook: () => {},
    },
  } as any
}

describe('clearOptions', () => {
  let home: string

  beforeEach(async () => {
    home = await fsp.mkdtemp(join(tmpdir(), 'devtools-options-'))
    vi.stubEnv('XDG_CONFIG_HOME', home)
  })

  afterEach(async () => {
    vi.unstubAllEnvs()
    await fsp.rm(home, { recursive: true, force: true })
  })

  it('resets the options of every tab, not only `ui`', async () => {
    const rpc = setupOptionsRPC(fakeContext())
    await rpc.updateOptions('ui', { scale: 2 })
    await rpc.updateOptions('behavior', { openInEditor: 'code' })
    await rpc.updateOptions('assets', { view: 'list' })

    await rpc.clearOptions()

    // Same server process, after the client reloads.
    expect((await rpc.getOptions('behavior')).openInEditor).toBeUndefined()

    // A restarted dev server reads the options back from disk.
    const restarted = setupOptionsRPC(fakeContext())
    expect((await restarted.getOptions('ui')).scale).toBe(1)
    expect((await restarted.getOptions('behavior')).openInEditor).toBeUndefined()
    expect((await restarted.getOptions('assets')).view).toBe('grid')
  })
})
