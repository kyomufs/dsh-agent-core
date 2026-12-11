// Заводские значения манифеста. Единственный источник: отсюда берутся
// defaults схемы, TOOLS.md и selftest. Пользовательские правки живут в
// конфиге профиля (Settings → Инструменты), а не здесь.

export const DEFAULT_HEADER = 'Инструментарий (единый манифест)'

export const DEFAULT_RULES = [
  'Один домен — один инструмент. Fallback называть явно: «X недоступен → Y (причина)».',
  'Инструмент недоступен или не проверен — результат помечается unverified, не выдумывать.',
  'Новый глобальный инструмент — только через ADR проекта, не ad-hoc.',
  'Скилл может переопределить строку манифеста для своей задачи.',
]

export const DEFAULT_DOMAINS = [
  { domain: 'Веб-поиск', tool: 'mcp__open-websearch__search', fallback: 'web_fetch → markitdown', when: 'новый факт, версия, API, документация' },
  { domain: 'URL / PDF / DOCX → md', tool: 'mcp__markitdown__convert_to_markdown', fallback: 'web_fetch + read', when: 'страница, документ, отчёт' },
  { domain: 'Браузер', tool: 'mcp__playwright__browser_*', fallback: 'mcp__agent-desktop__* (accessibility tree)', when: 'клик, JS-рендер, сессия' },
  { domain: 'Зрение по картинке', tool: 'readimage', fallback: 'modlens_readimage', when: 'скриншот, схема, фото: сначала встроенный, затем modlens' },
  { domain: 'Десктоп-GUI', tool: 'mcp__agent-desktop__*', fallback: 'mcp__playwright__browser_* (если это веб)', when: 'нативное окно, accessibility tree' },
  { domain: 'Файлы', tool: 'read / write_tool / edit_tool', fallback: 'bash — только бинарное или массовое', when: 'правка кода и текста' },
  { domain: 'Поиск по коду', tool: 'glob_tool / grep_tool', fallback: 'bash rg, если grep недоступен', when: 'найти файл или строку' },
  { domain: 'Команды и процессы', tool: 'bash', fallback: 'jobs для фоновых', when: 'сборка, тесты, git, системные утилиты' },
  { domain: 'Правила стека', tool: 'skill_tool', fallback: 'mcp__open-websearch__search + официальные доки', when: 'API фреймворка, дисциплина языка' },
  { domain: 'Офисные документы', tool: 'mcp__officecli__officecli', fallback: 'mcp__markitdown__convert_to_markdown', when: 'docx, xlsx, pptx' },
  { domain: 'LSP', tool: 'lsp_* (если включён)', fallback: 'bash <компилятор> --check', when: 'диагностика, символы, формат' },
  { domain: 'Subagent', tool: 'subagent', fallback: 'сам, если ≤3 шагов', when: '>5 источников, независимая ветка работы' },
  { domain: 'Многораундовая цель', tool: 'create_goal / update_goal', fallback: 'todo_write', when: 'работа переживает один ответ' },
  { domain: 'План', tool: 'todo_write', fallback: '—', when: '≥3 шага, нужен видимый прогресс' },
]

export const DEFAULT_NIX = {
  shell: 'nix shell nixpkgs#{dnsutils,inetutils,openssl,mihomo,nmap,mtr}',
  oneoff: 'nix run nixpkgs#<pkg> -- <args>',
  persistent: 'пакет в ~/.config/nixos-config → ch && ch --full',
  rule: 'Разовый инструмент — через nix shell; постоянный — в NixOS-конфиг, не ad-hoc в систему.',
}

export const DEFAULT_INSTALL = [
  { name: 'MCP-сервер', how: 'строка insert в profiles/<profile>/cordis.patch.yml, затем перезапуск dsh' },
  { name: 'CLI-пакет', how: 'nix shell nixpkgs#<pkg> (разово) или пакет в ~/.config/nixos-config (постоянно)' },
  { name: 'Плагин DSH', how: 'bundle в профиль через plugin_manager install_bundle (file:/path или npm-пакет)' },
]

export function defaultConfig() {
  return {
    header: DEFAULT_HEADER,
    rules: [...DEFAULT_RULES],
    domains: DEFAULT_DOMAINS.map((row) => ({ ...row })),
    nix: { ...DEFAULT_NIX },
    install: DEFAULT_INSTALL.map((row) => ({ ...row })),
  }
}
