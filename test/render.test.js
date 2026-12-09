import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeManifest, renderShort, renderLong } from '../lib/render.js'

const raw = {
  version: 3,
  domains: [
    { domain: 'browser', tool: 'playwright', fallback: 'agent-desktop', when: 'клик' },
    { domain: 'bad' },
  ],
  rules: ['одно правило', 42],
  nix: { shell: 'nix shell nixpkgs#{nmap}' },
  install: { cli: 'nix shell' },
}

test('normalizeManifest: отбрасывает неполные домены и не-строки', () => {
  const m = normalizeManifest(raw)
  assert.equal(m.version, 3)
  assert.equal(m.rows.length, 1)
  assert.equal(m.rows[0].tool, 'playwright')
  assert.equal(m.rows[0].fallback, 'agent-desktop')
  assert.deepEqual(m.rules, ['одно правило'])
})

test('normalizeManifest: fallback и when по умолчанию', () => {
  const m = normalizeManifest({ domains: [{ domain: 'x', tool: 'y' }] })
  assert.equal(m.rows[0].fallback, '—')
  assert.equal(m.rows[0].when, '')
  assert.equal(m.version, 1)
  assert.deepEqual(m.rules, [])
})

test('normalizeManifest: мусор отвергается', () => {
  assert.throws(() => normalizeManifest(null), /ожидается объект/)
  assert.throws(() => normalizeManifest({ domains: [] }), /пустой список/)
  assert.throws(() => normalizeManifest({}), /пустой список/)
})

test('renderShort: таблица с экранированием pipe и nix', () => {
  const out = renderShort(normalizeManifest({
    domains: [{ domain: 'a|b', tool: 'c\nd', when: 'e' }],
    nix: { shell: 'nix shell x' },
  }))
  assert.match(out, /\| a\\\|b \| c d \| — \| e \|/)
  assert.match(out, /Nix: разово `nix shell x`/)
})

test('renderLong: разделы Nix и установки', () => {
  const out = renderLong(normalizeManifest(raw))
  assert.match(out, /# TOOLS\.md/)
  assert.match(out, /## Nix/)
  assert.match(out, /## Как ставить прочие инструменты/)
  assert.match(out, /## Чего не делать/)
})

test('renderLong без nix/install не печатает пустые разделы', () => {
  const out = renderLong(normalizeManifest({ domains: [{ domain: 'a', tool: 'b' }] }))
  assert.ok(!out.includes('## Nix'))
  assert.ok(!out.includes('## Как ставить'))
})
