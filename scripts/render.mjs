#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { normalizeManifest, renderLong } from '../lib/render.js'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const outFlag = process.argv.indexOf('--out')
const out = outFlag > -1 ? resolve(process.argv[outFlag + 1]) : join(root, 'TOOLS.md')
const manifest = normalizeManifest(JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8')))
writeFileSync(out, renderLong(manifest) + '\n')
console.log(`ok: ${out} (${manifest.rows.length} domains)`)
