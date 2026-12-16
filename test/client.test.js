// Browser-side tests: YAML parser/serializer and text rendering.
// client.js loads as a regular bundle: we stub window.__ModuleLoader__,
// capture the factory, and use its __test exports.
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

test('default config survives a YAML roundtrip', () => {
  const cfg = defaultConfig()
  const parsed = readValue(parseYaml(toYaml(cfg)))
  assert.deepEqual(parsed, readValue(cfg))
})

test('YAML-sensitive strings are escaped and read back', () => {
  const cfg = {
    header: 'A: B # C "quoted"',
    rules: ['- leading dash', 'true', 'string with # hash', "single ' quotes", ''],
    domains: [{ domain: 'x|y', tool: 'a\nb', fallback: '', when: 'when: like this' }],
    nix: { shell: 'nix shell nixpkgs#{curl}', oneoff: '', persistent: '', rule: '' },
    install: [{ name: 'MCP', how: 'http://127.0.0.1:1/x?y=1' }],
  }
  const parsed = readValue(parseYaml(toYaml(cfg)))
  assert.equal(parsed.header, 'A: B # C "quoted"')
  assert.equal(parsed.order, undefined)
  assert.deepEqual(parsed.rules, ['- leading dash', 'true', 'string with # hash', "single ' quotes"])
  assert.equal(parsed.domains[0].domain, 'x|y')
  assert.equal(parsed.domains[0].tool, 'a\nb')
  assert.equal(parsed.domains[0].fallback, '—')
  assert.equal(parsed.nix.shell, 'nix shell nixpkgs#{curl}')
})

test('comments and single quotes are parsed', () => {
  const parsed = readValue(parseYaml([
    '# leading comment',
    "header: 'Title'  # trailing comment",
    'order: 42',
    'rules:',
    '  - "rule # not a comment"',
    'domains:',
    '  - domain: Web',
    '    tool: web_search # trailing',
    '    fallback: ""',
    '    when: test',
    'nix:',
    '  shell: ""',
    '  oneoff: ""',
    '  persistent: ""',
    '  rule: ""',
    'install: []',
  ].join('\n')))
  assert.equal(parsed.header, 'Title')
  assert.equal(parsed.order, undefined)
  assert.deepEqual(parsed.rules, ['rule # not a comment'])
  assert.equal(parsed.domains[0].tool, 'web_search')
  assert.equal(parsed.domains[0].fallback, '—')
  assert.deepEqual(parsed.install, [])
})

test('YAML errors name the line', () => {
  assert.throws(() => parseYaml('header: a\nunknown: b'), /line 2: unknown key/)
  assert.throws(() => parseYaml('header: "unclosed'), /unterminated double quote/)
  assert.throws(() => parseYaml('domains: [a, b]'), /expected an indented block/)
  assert.throws(() => parseYaml(''), /empty YAML/)
})

test('client render matches the server implementation', () => {
  const cfg = defaultConfig()
  cfg.domains = [{ domain: 'a|b', tool: 'c', fallback: '', when: 'x\ny' }]
  cfg.rules = ['rule']
  assert.equal(renderText(cfg), renderShort(cfg))
  cfg.domains = []
  assert.equal(renderText(cfg), renderShort(cfg))
})

test('validation catches empty domains and headers', () => {
  const cfg = readValue(defaultConfig())
  assert.equal(validate(cfg), '')
  assert.match(validate({ ...cfg, header: ' ' }), /Section header/)
  assert.match(validate({ ...cfg, domains: [{ domain: '', tool: 'x' }] }), /domain is empty/)
})
