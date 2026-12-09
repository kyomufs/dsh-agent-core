import { readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { normalizeManifest, renderShort } from './render.js'

export const name = 'dsh-agent-core'
export const inject = ['systemPrompt']

const DEFAULT_FILE = 'manifest.json'
const bundled = join(dirname(fileURLToPath(import.meta.url)), '..', DEFAULT_FILE)
const TTL_MS = 1000

export function apply(ctx, config = {}) {
  const candidates = [
    config.file,
    process.env.DSH_HOME ? join(process.env.DSH_HOME, DEFAULT_FILE) : undefined,
    bundled,
  ].filter(Boolean)
  const order = Number.isFinite(config.order) ? config.order : 18000
  const header = config.header ?? 'Инструментарий'

  let cache = { at: 0, text: null, mtimeMs: -1 }

  let lastError = null
  const load = () => {
    const now = Date.now()
    if (cache.text !== null && now - cache.at < TTL_MS) return cache.text
    for (const file of candidates) {
      try {
        const mtimeMs = statSync(file).mtimeMs
        if (cache.text === null || mtimeMs !== cache.mtimeMs || cache.file !== file) {
          const m = normalizeManifest(JSON.parse(readFileSync(file, 'utf8')))
          cache = { at: now, text: renderShort(m), mtimeMs, file }
        } else {
          cache.at = now
        }
        return cache.text
      } catch (error) {
        lastError = error
      }
    }
    if (cache.text !== null) return cache.text
    cache = { at: now, text: `## ${header}\n\nМанифест недоступен (${lastError?.code ?? lastError?.message ?? 'нет файла'}). Инструменты выбирать по общим правилам: один домен — один инструмент, fallback называть явно.`, mtimeMs: -1, file: null }
    return cache.text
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
