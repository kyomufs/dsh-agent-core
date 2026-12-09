#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { normalizeManifest, renderShort, renderLong } from '../lib/render.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const m = normalizeManifest(JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8')))
const short = renderShort(m)
const long = renderLong(m)
const checks = [
  [m.rows.length >= 10, 'rows >= 10'],
  [short.includes('| playwrignt') === false, 'no typo'],
  [short.includes('playwright'), 'browser row'],
  [short.includes('read_image'), 'vision row'],
  [short.includes('nix shell nixpkgs#'), 'nix line'],
  [long.includes('## Как ставить прочие инструменты'), 'install section'],
  [short.length < 4000, `short budget (${short.length} ch)`],
]
let bad = 0
for (const [ok, label] of checks) {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
  if (!ok) bad++
}
process.exit(bad === 0 ? 0 : 1)
