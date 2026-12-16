import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeConfig, renderShort, renderLong } from '../lib/render.js'

const raw = {
  header: 'Tools',
  domains: [
    { domain: 'browser', tool: 'playwright', fallback: 'agent-desktop', when: 'click' },
    { domain: 'bad' },
  ],
  rules: ['one rule', 42, '  '],
  nix: { shell: 'nix shell nixpkgs#{nmap}' },
  install: [{ name: 'cli', how: 'nix shell' }, { name: '', how: 'x' }],
}

test('normalizeConfig: drops incomplete rows and junk', () => {
  const cfg = normalizeConfig(raw)
  assert.equal(cfg.header, 'Tools')
  assert.equal(cfg.domains.length, 1)
  assert.equal(cfg.domains[0].tool, 'playwright')
  assert.equal(cfg.domains[0].fallback, 'agent-desktop')
  assert.deepEqual(cfg.rules, ['one rule', '42'])
  assert.deepEqual(cfg.install, [{ name: 'cli', how: 'nix shell' }])
})

test('normalizeConfig: defaults', () => {
  const cfg = normalizeConfig({})
  assert.match(cfg.header, /Tooling manifest/)
  assert.deepEqual(cfg.domains, [])
  assert.deepEqual(cfg.install, [])
  assert.equal(cfg.nix.persistent, '')
})

test('normalizeConfig: junk does not throw', () => {
  assert.doesNotThrow(() => normalizeConfig(null))
  assert.doesNotThrow(() => normalizeConfig({ domains: 'no', rules: 5 }))
  assert.doesNotThrow(() => normalizeConfig({ domains: [{ domain: 1, tool: null }] }))
})

test('renderShort: escapes pipes and newlines', () => {
  const out = renderShort({
    domains: [{ domain: 'a|b', tool: 'c\nd', when: 'e' }],
    nix: { shell: 'nix shell x', persistent: 'pkg in config' },
  })
  assert.match(out, /\| a\\\|b \| c d \| — \| e \|/)
  assert.match(out, /Nix: one-off `nix shell x`, permanent — `pkg in config`\./)
})

test('renderShort: an empty table gives a hint instead of throwing', () => {
  const out = renderShort({ domains: [], rules: ['r'] })
  assert.match(out, /Domain table is empty/)
  assert.match(out, /- r/)
})

test('renderLong: Nix and installation sections', () => {
  const out = renderLong(raw)
  assert.match(out, /# TOOLS\.md/)
  assert.match(out, /## Nix/)
  assert.match(out, /## Installing other tools/)
  assert.match(out, /## Don't/)
})

test('renderLong omits empty sections when nix/install are absent', () => {
  const out = renderLong({ domains: [{ domain: 'a', tool: 'b' }] })
  assert.ok(!out.includes('## Nix'))
  assert.ok(!out.includes('## Installing other tools'))
})
