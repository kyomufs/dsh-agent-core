#!/usr/bin/env node
// Checks the default manifest: required routes, prompt budget, TOOLS.md sections.
import { defaultConfig } from '../lib/defaults.js'
import { normalizeConfig, renderLong, renderShort } from '../lib/render.js'

const cfg = normalizeConfig(defaultConfig())
const short = renderShort(cfg)
const long = renderLong(cfg)
const checks = [
  [cfg.domains.length >= 10, 'domains >= 10'],
  [short.includes('playwright'), 'browser row'],
  [short.includes('readimage'), 'vision row'],
  [short.includes('nix shell nixpkgs#'), 'nix line'],
  [short.includes('- One domain, one tool'), 'rules rendered'],
  [long.includes('## Installing other tools'), 'install section'],
  [long.includes("## Don't"), 'forbidden section'],
  [short.length < 4000, `short budget (${short.length} ch)`],
]
let bad = 0
for (const [ok, label] of checks) {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`)
  if (!ok) bad++
}
process.exit(bad === 0 ? 0 : 1)
