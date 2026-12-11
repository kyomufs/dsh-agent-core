import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeConfig, renderShort, renderLong } from '../lib/render.js'

const raw = {
  header: 'Инструменты',
  domains: [
    { domain: 'browser', tool: 'playwright', fallback: 'agent-desktop', when: 'клик' },
    { domain: 'bad' },
  ],
  rules: ['одно правило', 42, '  '],
  nix: { shell: 'nix shell nixpkgs#{nmap}' },
  install: [{ name: 'cli', how: 'nix shell' }, { name: '', how: 'x' }],
}

test('normalizeConfig: отбрасывает неполные строки и мусор', () => {
  const cfg = normalizeConfig(raw)
  assert.equal(cfg.header, 'Инструменты')
  assert.equal(cfg.domains.length, 1)
  assert.equal(cfg.domains[0].tool, 'playwright')
  assert.equal(cfg.domains[0].fallback, 'agent-desktop')
  assert.deepEqual(cfg.rules, ['одно правило', '42'])
  assert.deepEqual(cfg.install, [{ name: 'cli', how: 'nix shell' }])
})

test('normalizeConfig: значения по умолчанию', () => {
  const cfg = normalizeConfig({})
  assert.match(cfg.header, /Инструментарий/)
  assert.deepEqual(cfg.domains, [])
  assert.deepEqual(cfg.install, [])
  assert.equal(cfg.nix.persistent, '')
})

test('normalizeConfig: мусор не бросает', () => {
  assert.doesNotThrow(() => normalizeConfig(null))
  assert.doesNotThrow(() => normalizeConfig({ domains: 'нет', rules: 5 }))
  assert.doesNotThrow(() => normalizeConfig({ domains: [{ domain: 1, tool: null }] }))
})

test('renderShort: экранирование pipe и перевода строки', () => {
  const out = renderShort({
    domains: [{ domain: 'a|b', tool: 'c\nd', when: 'e' }],
    nix: { shell: 'nix shell x', persistent: 'pkg in config' },
  })
  assert.match(out, /\| a\\\|b \| c d \| — \| e \|/)
  assert.match(out, /Nix: разово `nix shell x`, постоянно — `pkg in config`\./)
})

test('renderShort: пустая таблица даёт подсказку, а не исключение', () => {
  const out = renderShort({ domains: [], rules: ['r'] })
  assert.match(out, /Таблица доменов пуста/)
  assert.match(out, /- r/)
})

test('renderLong: разделы Nix и установки', () => {
  const out = renderLong(raw)
  assert.match(out, /# TOOLS\.md/)
  assert.match(out, /## Nix/)
  assert.match(out, /## Как ставить прочие инструменты/)
  assert.match(out, /## Чего не делать/)
})

test('renderLong без nix/install не печатает пустые разделы', () => {
  const out = renderLong({ domains: [{ domain: 'a', tool: 'b' }] })
  assert.ok(!out.includes('## Nix'))
  assert.ok(!out.includes('## Как ставить'))
})
