import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { normalizeManifest, renderShort } from './render.js'

export const name = 'dsh-agent-core'
export const inject = ['systemPrompt']

const DEFAULT_FILE = 'manifest.json'
const TTL_MS = 1000

export function apply(ctx, config = {}) {
  const file = config.file ?? (process.env.DSH_HOME ? join(process.env.DSH_HOME, DEFAULT_FILE) : DEFAULT_FILE)
  const order = Number.isFinite(config.order) ? config.order : 18000
  const header = config.header ?? 'Инструментарий'

  let cache = { at: 0, text: null, mtimeMs: -1 }

  const load = () => {
    const now = Date.now()
    if (cache.text !== null && now - cache.at < TTL_MS) return cache.text
    try {
      const mtimeMs = statSync(file).mtimeMs
      if (cache.text === null || mtimeMs !== cache.mtimeMs) {
        const m = normalizeManifest(JSON.parse(readFileSync(file, 'utf8')))
        cache = { at: now, text: renderShort(m), mtimeMs }
      } else {
        cache.at = now
      }
      return cache.text
    } catch (error) {
      if (cache.text !== null) return cache.text
      cache = { at: now, text: `## ${header}\n\nМанифест \`${file}\` недоступен (${error.code ?? error.message}). Инструменты выбирать по общим правилам: один домен — один инструмент, fallback называть явно.`, mtimeMs: -1 }
      return cache.text
    }
  }

  ctx.inject(['systemPrompt'], (scope) => {
    scope.systemPrompt.section({
      name: 'agent-core:manifest',
      order,
      interpolate: false,
      text: load,
    })
  })
}
