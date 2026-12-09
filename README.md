# dsh-agent-core

Единый манифест инструментов для всех агентов DSH. Плагин регистрирует секцию системного промпта (order 18000) из `manifest.json`; `TOOLS.md` — сгенерированный человекочитаемый реестр.

## Что делает

- Одна короткая таблица «домен → инструмент → fallback → когда» в системном промпте каждого агента.
- Явный fallback: vision — встроенный `read_image`, затем modlens; браузер — playwright, затем agent-desktop.
- Раздел «как ставить прочие инструменты»: MCP, CLI через `nix shell`, bundle-плагин.
- Строки читаются из `$DSH_HOME/manifest.json` с TTL 1 с: правишь манифест — промпт подхватывает без рестарта.
- Файл недоступен → секция с общим правилом, без падения агента.

## Установка

```bash
cp manifest.json "$DSH_HOME/manifest.json"
node scripts/render.mjs --out "$DSH_HOME/TOOLS.md"
```

Строка плагина в `profiles/<profile>/cordis.patch.yml`:

```yaml
- id: agent-core
  name: dsh-agent-core
```

Плагин сам объявляет `inject: ['systemPrompt']`, отдельный `inject` в строке не нужен.

## Правка

1. `manifest.json` — единственный источник истины.
2. `npm run selftest` — проверка бюджета и обязательных строк.
3. `npm run render` — перегенерация `TOOLS.md`.
