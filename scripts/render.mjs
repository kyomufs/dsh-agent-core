#!/usr/bin/env node
// Generates TOOLS.md from the default values in lib/defaults.js.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { renderLong, normalizeConfig } from '../lib/render.js'
import { defaultConfig } from '../lib/defaults.js'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const outFlag = process.argv.indexOf('--out')
const out = outFlag > -1 ? resolve(process.argv[outFlag + 1]) : join(root, 'TOOLS.md')
const cfg = normalizeConfig(defaultConfig())
writeFileSync(out, renderLong(cfg) + '\n')
console.log(`ok: ${out} (${cfg.domains.length} domains)`)
