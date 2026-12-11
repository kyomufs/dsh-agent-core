// dsh-agent-core: секция системного промпта с маршрутами «домен → инструмент».
// Конфиг живой: текст секции читает volatile-ссылки на каждой сборке промпта,
// поэтому правка в Settings → Инструменты действует без перезапуска.

import { renderShort } from './render.js'
import { Config } from './schema.js'

export { Config }

export const name = 'dsh-agent-core'
export const inject = ['systemPrompt']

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
      name: 'agent-core:manifest',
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
}
