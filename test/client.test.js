// Тесты браузерной части: YAML-парсер/сериализатор и рендер в текст.
// client.js грузится как обычный bundle: подменяем window.__ModuleLoader__,
// забираем фабрику и работаем с её __test-экспортом.
import test from 'node:test'
import assert from 'node:assert/strict'

import { defaultConfig } from '../lib/defaults.js'
import { renderShort } from '../lib/render.js'

let registration
globalThis.window = {
  __ModuleLoader__: {
    load(reg) {
      registration = reg
    },
  },
}

await import('../client.js')

const reactStub = {
  createElement() {},
  useCallback() {},
  useState() {},
  useEffect() {},
  useMemo() {},
  useRef() {},
  useSyncExternalStore() {},
}

const plugin = registration.factory((specifier) => {
  if (specifier === 'react') return reactStub
  throw new Error(`unexpected require(${specifier})`)
})
const { parseYaml, toYaml, readValue, renderText, validate } = plugin.__test

test('конфиг по умолчанию переживает roundtrip YAML', () => {
  const cfg = defaultConfig()
  const parsed = readValue(parseYaml(toYaml(cfg)))
  assert.deepEqual(parsed, readValue(cfg))
})

test('опасные для YAML строки экранируются и читаются обратно', () => {
  const cfg = {
    header: 'A: B # C "quoted"',
    rules: ['- leading dash', 'true', 'строка с # решёткой', "одинарные ' кавычки", ''],
    domains: [{ domain: 'x|y', tool: 'a\nb', fallback: '', when: 'когда: вот так' }],
    nix: { shell: 'nix shell nixpkgs#{curl}', oneoff: '', persistent: '', rule: '' },
    install: [{ name: 'MCP', how: 'http://127.0.0.1:1/x?y=1' }],
  }
  const parsed = readValue(parseYaml(toYaml(cfg)))
  assert.equal(parsed.header, 'A: B # C "quoted"')
  assert.equal(parsed.order, undefined)
  assert.deepEqual(parsed.rules, ['- leading dash', 'true', 'строка с # решёткой', "одинарные ' кавычки"])
  assert.equal(parsed.domains[0].domain, 'x|y')
  assert.equal(parsed.domains[0].tool, 'a\nb')
  assert.equal(parsed.domains[0].fallback, '—')
  assert.equal(parsed.nix.shell, 'nix shell nixpkgs#{curl}')
})

test('комментарии и одинарные кавычки разбираются', () => {
  const parsed = readValue(parseYaml([
    '# ведущий комментарий',
    "header: 'Заголовок'  # хвостовой",
    'order: 42',
    'rules:',
    '  - "правило # не комментарий"',
    'domains:',
    '  - domain: Веб',
    '    tool: web_search # хвост',
    '    fallback: ""',
    '    when: тест',
    'nix:',
    '  shell: ""',
    '  oneoff: ""',
    '  persistent: ""',
    '  rule: ""',
    'install: []',
  ].join('\n')))
  assert.equal(parsed.header, 'Заголовок')
  assert.equal(parsed.order, undefined)
  assert.deepEqual(parsed.rules, ['правило # не комментарий'])
  assert.equal(parsed.domains[0].tool, 'web_search')
  assert.equal(parsed.domains[0].fallback, '—')
  assert.deepEqual(parsed.install, [])
})

test('ошибки YAML называют строку', () => {
  assert.throws(() => parseYaml('header: a\nunknown: b'), /строка 2: неизвестный ключ/)
  assert.throws(() => parseYaml('header: "не закрыта'), /незакрытая двойная кавычка/)
  assert.throws(() => parseYaml('domains: [a, b]'), /ожидался блок/)
  assert.throws(() => parseYaml(''), /пустой YAML/)
})

test('рендер совпадает с серверной реализацией', () => {
  const cfg = defaultConfig()
  cfg.domains = [{ domain: 'a|b', tool: 'c', fallback: '', when: 'x\ny' }]
  cfg.rules = ['правило']
  assert.equal(renderText(cfg), renderShort(cfg))
  cfg.domains = []
  assert.equal(renderText(cfg), renderShort(cfg))
})

test('валидация ловит пустые домены и заголовок', () => {
  const cfg = readValue(defaultConfig())
  assert.equal(validate(cfg), '')
  assert.match(validate({ ...cfg, header: ' ' }), /Заголовок/)
  assert.match(validate({ ...cfg, domains: [{ domain: '', tool: 'x' }] }), /Домен/)
})
