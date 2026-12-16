// dsh-toolmap: a system-prompt section with "domain → tool" routes.
// Live config: the section text reads volatile refs on every prompt assembly,
// so edits in Settings → Tools → ToolMap apply without a restart.
// GET /toolmap/probe assembles the prompt and proves the section is present.

import { renderShort } from './render.js'
import { Config } from './schema.js'
import { describeProbe, probeAssembly, PROBE_PATH } from './probe.js'

export { Config }

export const name = 'dsh-toolmap'
export const inject = ['systemPrompt', 'webServer']

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  })

export function apply(ctx, config) {
  const read = () => ({
    header: config.header.get(),
    rules: config.rules.get(),
    domains: config.domains.get(),
    nix: config.nix.get(),
    install: config.install.get(),
  })

  ctx.inject(['systemPrompt'], (scope) => {
    scope.systemPrompt.section({
      name: 'toolmap:manifest',
      order: config.order,
      interpolate: false,
      text: () => {
        try {
          return renderShort(read())
        } catch (error) {
          return `## Tooling manifest\n\nManifest render failed: ${error?.message ?? error}`
        }
      },
    })
  })

  ctx.inject(['webServer', 'systemPrompt'], (scope) => {
    scope.effect(() => scope.webServer.register({
      kind: 'exact',
      path: PROBE_PATH,
      resource: async () => {
        try {
          const assembly = await scope.systemPrompt.assemble({})
          const result = probeAssembly(assembly?.sections)
          return json({ ok: true, describe: describeProbe(result), ...result })
        } catch (error) {
          return json({ ok: false, error: String(error?.message ?? error) }, 500)
        }
      },
    }), 'dsh-toolmap:probe')
  })
}
