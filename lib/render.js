const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').trim()

export function normalizeManifest(raw) {
  if (!raw || typeof raw !== 'object') throw new TypeError('manifest: ожидается объект')
  const domains = Array.isArray(raw.domains) ? raw.domains : []
  const rows = domains
    .filter((d) => d && typeof d.domain === 'string' && typeof d.tool === 'string')
    .map((d) => ({
      domain: d.domain,
      tool: d.tool,
      fallback: d.fallback ?? '—',
      when: d.when ?? '',
    }))
  if (rows.length === 0) throw new TypeError('manifest: пустой список domains')
  const rules = (Array.isArray(raw.rules) ? raw.rules : []).filter((r) => typeof r === 'string')
  return {
    version: Number(raw.version) || 1,
    rules,
    rows,
    nix: raw.nix ?? {},
    install: raw.install ?? {},
  }
}

export function renderShort(m) {
  const lines = ['## Инструментарий (единый манифест)', '', 'Один домен — один инструмент; fallback называть явно.']
  lines.push('', '| Домен | Инструмент | Fallback | Когда |', '| --- | --- | --- | --- |')
  for (const r of m.rows) lines.push(`| ${cell(r.domain)} | ${cell(r.tool)} | ${cell(r.fallback)} | ${cell(r.when)} |`)
  if (m.nix?.shell) {
    lines.push('', `Nix: разово \`${m.nix.shell}\`, постоянно — \`${m.nix.persistent}\`.`)
  }
  if (m.rules.length) {
    lines.push('', 'Правила:')
    for (const r of m.rules) lines.push(`- ${r}`)
  }
  return lines.join('\n')
}

export function renderLong(m) {
  const out = ['# TOOLS.md — реестр инструментов агента', '']
  out.push('Источник истины: `manifest.json`. Файл сгенерирован `node scripts/render.mjs`; править манифест, не этот файл.', '')
  out.push(renderShort(m), '')
  if (m.nix && Object.keys(m.nix).length) {
    out.push('## Nix', '')
    if (m.nix.shell) out.push(`- Разовый набор: \`${m.nix.shell}\``)
    if (m.nix.oneoff) out.push(`- Один пакет: \`${m.nix.oneoff}\``)
    if (m.nix.persistent) out.push(`- Постоянно: ${m.nix.persistent}`)
    if (m.nix.rule) out.push(`- Правило: ${m.nix.rule}`)
    out.push('')
  }
  if (m.install && Object.keys(m.install).length) {
    out.push('## Как ставить прочие инструменты', '')
    for (const [k, v] of Object.entries(m.install)) out.push(`- **${k}** — ${v}`)
    out.push('')
  }
  out.push('## Чего не делать', '')
  out.push('- Не вызывать два инструмента одного домена подряд «на всякий случай».')
  out.push('- Не выдавать результат без источника, если инструмент вернул пусто: сначала второй путь, потом `unverified`.')
  out.push('- Не тащить в контекст полный дамп, если достаточно 1–2 КБ выжимки.')
  return out.join('\n')
}
