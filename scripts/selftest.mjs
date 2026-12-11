#!/usr/bin/env node
// Проверяет заводской манифест: обязательные маршруты, бюджет промпта, разделы TOOLS.md.
import { defaultConfig } from '../lib/defaults.js'
import { normalizeConfig, renderLong, renderShort } from '../lib/render.js'

const cfg = normalizeConfig(defaultConfig())
const short = renderShort(cfg)
const long = renderLong(cfg)
const checks = [
  [cfg.domains.length >= 10, 'domains >= 10'],
  [short.includes('playwright'), 'browser row'],
  [short.includes('read_image'), 'vision row'],
  [short.includes('nix shell nixpkgs#'), 'nix line'],
  [short.includes('- Один домен — один инструмент'), 'rules rendered'],
  [long.includes('## Как ставить прочие инструменты'), 'install section'],
  [long.includes('## Чего не делать'), 'forbidden section'],
  [short.length < 4000, `short budget (${short.length} ch)`],
]
let bad = 0
for (const [ok, label] of checks) {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
  if (!ok) bad++
}
process.exit(bad === 0 ? 0 : 1)
