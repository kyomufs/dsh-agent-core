#!/usr/bin/env node
// Шесть проверок с доказательством: схема, бюджет, домены, синхронность TOOLS.md,
// поведение пробы и самый свежий лог сессии. Каждая строка — PASS/FAIL и факт,
// по которому видно, что именно проверено. Код возврата 1 при любом FAIL.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { defaultConfig } from '../lib/defaults.js'
import { Config } from '../lib/schema.js'
import { normalizeConfig, renderLong, renderShort } from '../lib/render.js'
import { DEFAULT_HEADER } from '../lib/defaults.js'
import { probeAssembly } from '../lib/probe.js'

const results = []
const check = (label, ok, detail) => results.push({ label, ok: Boolean(ok), detail })

const cfg = normalizeConfig(defaultConfig())
const short = renderShort(cfg)
const long = renderLong(cfg)

// 1. Схема: заводские значения проходят z-схему и дают непустой конфиг.
try {
  const parsed = Config({})
  const domains = parsed.domains?.get?.() ?? []
  const header = parsed.header?.get?.()
  check('schema parses defaults', Array.isArray(domains) && domains.length === cfg.domains.length && typeof header === 'string' && header.length > 0,
    `${domains.length} доменов, заголовок «${header}», order ${parsed.order}`)
} catch (error) {
  check('schema parses defaults', false, String(error?.message ?? error))
}

// 2. Бюджет: секция и реестр не должны бесконечно расти.
check('render budget', short.length < 4000 && long.length < 12000,
  `short ${short.length} ch, long ${long.length} ch`)

// 3. Домены: нет пустых полей и нет двух строк на один домен.
const empty = cfg.domains.filter((row) => !row.domain || !row.tool).length
const seen = new Set()
const dupes = cfg.domains.filter((row) => (seen.has(row.domain) ? true : (seen.add(row.domain), false)))
check('domains well formed', empty === 0 && dupes.length === 0,
  `${cfg.domains.length} строк, пустых ${empty}, дублей ${dupes.length}${dupes.length ? `: ${dupes.map((d) => d.domain).join(', ')}` : ''}`)

// 4. TOOLS.md совпадает с рендером заводских значений.
const toolsPath = new URL('../TOOLS.md', import.meta.url)
const onDisk = existsSync(toolsPath) ? readFileSync(toolsPath, 'utf8') : ''
check('TOOLS.md in sync', onDisk.trim() === long.trim(),
  onDisk ? `${onDisk.length} ch в файле, ${long.length} ch в рендере` : 'файла нет')

// 5. Проба: находит секцию и распознаёт подмену complete-промптом.
const hit = probeAssembly([
  { name: 'other', text: 'abc' },
  { name: 'toolmap:manifest', text: 'xyz12' },
])
const frozen = probeAssembly([{ name: 'preset:complete', text: 'full prompt' }])
check('probe logic', hit.present && hit.position === 2 && hit.chars === 5 && frozen.frozenByComplete && !frozen.present,
  `нашли позицию ${hit.position}/${hit.total}, ${hit.chars} симв.; подмена complete распознана: ${frozen.frozenByComplete}`)

// 6. Доказательство из настоящей сессии: новейший лог хранит секцию в сообщениях.
const home = process.env.DSH_HOME ?? join(homedir(), '.agent', 'agents', 'dsh', 'home')
const log = newestSessionLog(join(home, 'sessions'))
if (!log) {
  check('session log carries section', false, `лог не найден под ${join(home, 'sessions')}`)
} else {
  let text = ''
  try {
    text = execFileSync('zstd', ['-dc', log.file], { maxBuffer: 512 * 1024 * 1024 }).toString('utf8')
  } catch (error) {
    text = ''
  }
  const headerHits = text.split(DEFAULT_HEADER).length - 1
  const tableHits = text.split('| Домен | Инструмент |').length - 1
  check('session log carries section', headerHits > 0 && tableHits > 0,
    `${log.slug}/${log.id.slice(0, 15)}: заголовок ${headerHits}×, таблица ${tableHits}×`)
}

function newestSessionLog(root) {
  if (!existsSync(root)) return undefined
  let best
  for (const slug of readdirSync(root)) {
    const dir = join(root, slug)
    let names = []
    try {
      names = readdirSync(dir)
    } catch {
      continue
    }
    for (const id of names) {
      const file = join(dir, id, 'session.v4.jsonl.zstd')
      if (!existsSync(file)) continue
      const mtime = statSync(file).mtimeMs
      if (!best || mtime > best.mtime) best = { file, slug, id, mtime }
    }
  }
  return best
}

let failed = 0
for (const row of results) {
  if (!row.ok) failed++
  console.log(`${row.ok ? 'PASS' : 'FAIL'} ${row.label} — ${row.detail}`)
}
console.log(`\n${results.length - failed}/${results.length} проверок прошли`)
process.exit(failed === 0 ? 0 : 1)
