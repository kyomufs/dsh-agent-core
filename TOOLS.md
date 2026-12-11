# TOOLS.md — реестр инструментов агента

Источник истины: конфиг `dsh-agent-core` (Settings → Инструменты). Файл сгенерирован `node scripts/render.mjs` из `lib/defaults.js`; править настройки, а не этот файл.

## Инструментарий (единый манифест)

Один домен — один инструмент; fallback называть явно.

| Домен | Инструмент | Fallback | Когда |
| --- | --- | --- | --- |
| Веб-поиск | mcp__open-websearch__search | web_fetch → markitdown | новый факт, версия, API, документация |
| URL / PDF / DOCX → md | mcp__markitdown__convert_to_markdown | web_fetch + read | страница, документ, отчёт |
| Браузер | mcp__playwright__browser_* | mcp__agent-desktop__* (accessibility tree) | клик, JS-рендер, сессия |
| Зрение по картинке | readimage | modlens_readimage | скриншот, схема, фото: сначала встроенный, затем modlens |
| Десктоп-GUI | mcp__agent-desktop__* | mcp__playwright__browser_* (если это веб) | нативное окно, accessibility tree |
| Файлы | read / write_tool / edit_tool | bash — только бинарное или массовое | правка кода и текста |
| Поиск по коду | glob_tool / grep_tool | bash rg, если grep недоступен | найти файл или строку |
| Команды и процессы | bash | jobs для фоновых | сборка, тесты, git, системные утилиты |
| Правила стека | skill_tool | mcp__open-websearch__search + официальные доки | API фреймворка, дисциплина языка |
| Офисные документы | mcp__officecli__officecli | mcp__markitdown__convert_to_markdown | docx, xlsx, pptx |
| LSP | lsp_* (если включён) | bash <компилятор> --check | диагностика, символы, формат |
| Subagent | subagent_tool / subagentfork | сам, если ≤3 шагов | >5 источников, независимая ветка работы |
| Многораундовая цель | create_goal / update_goal | todo_write | работа переживает один ответ |
| План | todo_write | — | ≥3 шага, нужен видимый прогресс |

Nix: разово `nix shell nixpkgs#{dnsutils,inetutils,openssl,mihomo,nmap,mtr}`, постоянно — `пакет в ~/.config/nixos-config → ch && ch --full`.

Правила:
- Один домен — один инструмент. Fallback называть явно: «X недоступен → Y (причина)».
- Инструмент недоступен или не проверен — результат помечается unverified, не выдумывать.
- Новый глобальный инструмент — только через ADR проекта, не ad-hoc.
- Скилл может переопределить строку манифеста для своей задачи.

## Nix

- Разовый набор: `nix shell nixpkgs#{dnsutils,inetutils,openssl,mihomo,nmap,mtr}`
- Один пакет: `nix run nixpkgs#<pkg> -- <args>`
- Постоянно: пакет в ~/.config/nixos-config → ch && ch --full
- Правило: Разовый инструмент — через nix shell; постоянный — в NixOS-конфиг, не ad-hoc в систему.

## Как ставить прочие инструменты

- **MCP-сервер** — строка insert в profiles/<profile>/cordis.patch.yml, затем перезапуск dsh
- **CLI-пакет** — nix shell nixpkgs#<pkg> (разово) или пакет в ~/.config/nixos-config (постоянно)
- **Плагин DSH** — bundle в профиль через plugin_manager install_bundle (file:/path или npm-пакет)

## Чего не делать

- Не вызывать два инструмента одного домена подряд «на всякий случай».
- Не выдавать результат без источника, если инструмент вернул пусто: сначала второй путь, потом `unverified`.
- Не тащить в контекст полный дамп, если достаточно 1–2 КБ выжимки.
