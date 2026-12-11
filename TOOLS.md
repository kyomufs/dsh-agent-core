# TOOLS.md — реестр инструментов агента

Источник истины: конфиг `dsh-agent-core` (Settings → Инструменты). Файл сгенерирован `node scripts/render.mjs` из `lib/defaults.js`; править настройки, а не этот файл.

## Инструментарий (единый манифест)

Один домен — один инструмент; fallback называть явно.

| Домен | Инструмент | Fallback | Когда |
| --- | --- | --- | --- |
| Веб-поиск | web_search | web_fetch → markitdown | новый факт, версия, API, документация |
| URL / PDF / DOCX → md | markitdown | web_fetch + read | страница, документ, отчёт |
| Браузер | playwright (MCP) | agent-desktop + accessibility tree | клик, JS-рендер, сессия |
| Зрение по картинке | read_image (встроенный) | modlens | скриншот, схема, фото: сначала встроенный, затем modlens |
| Десктоп-GUI | agent-desktop | playwright (если это веб) | нативное окно, accessibility tree |
| Файлы | read / write / edit / apply_patch | bash — только бинарное или массовое | правка кода и текста |
| Поиск по коду | glob / grep | bash rg, если grep недоступен | найти файл или строку |
| Команды и процессы | bash | jobs для фоновых | сборка, тесты, git, системные утилиты |
| Правила стека | skill | web_search + официальные доки | API фреймворка, дисциплина языка |
| Офисные документы | officecli (скиллы office*) | markitdown для чтения | docx, xlsx, pptx |
| LSP | lsp_* (если включён) | bash <компилятор> --check | диагностика, символы, формат |
| Subagent | subagent | сам, если ≤3 шагов | >5 источников, независимая ветка работы |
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
