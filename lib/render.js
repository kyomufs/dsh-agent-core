// Рендер манифеста из конфига. Обе функции чистые и никогда не бросают:
// кривая строка в таблице не должна ронять сборку системного промпта.
// Пустые строки отбрасываются, pipe и переводы строк экранируются.

import { DEFAULT_HEADER } from './defaults.js'

const cell = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim()

const text = (v) => String(v ?? '').trim()

export function normalizeConfig(raw) {
  const source = raw && typeof raw === 'object' ? raw : {}
  const domains = (Array.isArray(source.domains) ? source.domains : [])
    .map((row) => ({
      domain: text(row?.domain),
      tool: text(row?.tool),
      fallback: text(row?.fallback) || '—',
      when: text(row?.when),
    }))
    .filter((row) => row.domain && row.tool)
  const rules = (Array.isArray(source.rules) ? source.rules : [])
    .map(text)
    .filter(Boolean)
  const install = (Array.isArray(source.install) ? source.install : [])
    .map((row) => ({ name: text(row?.name), how: text(row?.how) }))
    .filter((row) => row.name && row.how)
  const nixSource = source.nix && typeof source.nix === 'object' ? source.nix : {}
  return {
    header: text(source.header) || DEFAULT_HEADER,
    rules,
    domains,
    nix: {
      shell: text(nixSource.shell),
      oneoff: text(nixSource.oneoff),
      persistent: text(nixSource.persistent),
      rule: text(nixSource.rule),
    },
    install,
  }
}

export function renderShort(raw) {
  const cfg = normalizeConfig(raw)
  const lines = [`## ${cfg.header}`, '', 'Один домен — один инструмент; fallback называть явно.']
  if (cfg.domains.length) {
    lines.push('', '| Домен | Инструмент | Fallback | Когда |', '| --- | --- | --- | --- |')
    for (const row of cfg.domains) {
      lines.push(`| ${cell(row.domain)} | ${cell(row.tool)} | ${cell(row.fallback)} | ${cell(row.when)} |`)
    }
  } else {
    lines.push('', '> Таблица доменов пуста: заполните Settings → Инструменты.')
  }
  if (cfg.nix.shell) {
    lines.push('', `Nix: разово \`${cfg.nix.shell}\`, постоянно — \`${cfg.nix.persistent}\`.`)
  }
  if (cfg.rules.length) {
    lines.push('', 'Правила:')
    for (const rule of cfg.rules) lines.push(`- ${rule}`)
  }
  return lines.join('\n')
}

export function renderLong(raw) {
  const cfg = normalizeConfig(raw)
  const out = [
    '# TOOLS.md — реестр инструментов агента',
    '',
    'Источник истины: конфиг `dsh-agent-core` (Settings → Инструменты). Файл сгенерирован `node scripts/render.mjs` из `lib/defaults.js`; править настройки, а не этот файл.',
    '',
    renderShort(cfg),
    '',
  ]
  if (cfg.nix.shell || cfg.nix.oneoff || cfg.nix.persistent || cfg.nix.rule) {
    out.push('## Nix', '')
    if (cfg.nix.shell) out.push(`- Разовый набор: \`${cfg.nix.shell}\``)
    if (cfg.nix.oneoff) out.push(`- Один пакет: \`${cfg.nix.oneoff}\``)
    if (cfg.nix.persistent) out.push(`- Постоянно: ${cfg.nix.persistent}`)
    if (cfg.nix.rule) out.push(`- Правило: ${cfg.nix.rule}`)
    out.push('')
  }
  if (cfg.install.length) {
    out.push('## Как ставить прочие инструменты', '')
    for (const row of cfg.install) out.push(`- **${row.name}** — ${row.how}`)
    out.push('')
  }
  out.push('## Чего не делать', '')
  out.push('- Не вызывать два инструмента одного домена подряд «на всякий случай».')
  out.push('- Не выдавать результат без источника, если инструмент вернул пусто: сначала второй путь, потом `unverified`.')
  out.push('- Не тащить в контекст полный дамп, если достаточно 1–2 КБ выжимки.')
  return out.join('\n')
}
