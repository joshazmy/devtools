import type { Nuxt } from 'nuxt/schema'
import type { NuxtDevtoolsServerContext } from '../src/types'
import { createHooks } from 'hookable'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setupGeneralRPC } from '../src/server-rpc/general'

function fakeContext(runtimeConfig: Record<string, any>) {
  const hooks = createHooks()
  return {
    nuxt: {
      options: { runtimeConfig },
      hooks,
      hook: hooks.hook.bind(hooks),
    } as unknown as Nuxt,
    options: {},
    refresh: () => {},
    openInEditorHooks: [],
  } as unknown as NuxtDevtoolsServerContext
}

describe('getServerRuntimeConfig', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('applies env overrides without mutating nuxt.options.runtimeConfig', () => {
    vi.stubEnv('NUXT_API_SECRET', 'from-env')
    vi.stubEnv('NUXT_PUBLIC_API_BASE', '/from-env')
    vi.stubEnv('NUXT_PUBLIC_NESTED_FLAG', 'true')

    const runtimeConfig = {
      apiSecret: 'from-config',
      public: {
        apiBase: '/from-config',
        nested: { flag: false },
      },
    }
    const rpc = setupGeneralRPC(fakeContext(runtimeConfig))

    expect(rpc.getServerRuntimeConfig()).toEqual({
      apiSecret: 'from-env',
      public: {
        apiBase: '/from-env',
        nested: { flag: true },
      },
    })

    expect(runtimeConfig).toEqual({
      apiSecret: 'from-config',
      public: {
        apiBase: '/from-config',
        nested: { flag: false },
      },
    })
  })
})
