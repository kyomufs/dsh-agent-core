// dsh-toolmap: секция системного промпта с маршрутами «домен → инструмент».
// Конфиг живой: текст секции читает volatile-ссылки на каждой сборке промпта,
// поэтому правка в Settings → Инструменты действует без перезапуска.
// GET /toolmap/probe собирает промпт и доказывает, что секция в нём оказалась.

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
          return `## Инструментарий\n\nМанифест не отрендерен: ${error?.message ?? error}`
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
