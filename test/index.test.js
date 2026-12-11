import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, Config } from '../lib/index.js'

function mount(config) {
  let section
  const ctx = {
    inject(names, callback) {
      assert.deepEqual(names, ['systemPrompt'])
      callback({ systemPrompt: { section(value) { section = value } } })
    },
  }
  apply(ctx, config)
  return section
}

test('apply: регистрирует секцию с order из конфига', () => {
  const section = mount(Config({ order: 12345 }))
  assert.equal(section.name, 'agent-core:manifest')
  assert.equal(section.order, 12345)
  assert.equal(section.interpolate, false)
})

test('apply: текст секции собирается из живого конфига', () => {
  const section = mount(Config({}))
  const text = section.text()
  assert.match(text, /## Инструментарий \(единый манифест\)/)
  assert.match(text, /\| Браузер \| mcp__playwright__browser_\* \|/)
  assert.match(text, /Nix: разово `nix shell nixpkgs#/)
  assert.match(text, /mcp__open-websearch__search/)
})

test('apply: текст не бросает на пустом списке доменов', () => {
  const section = mount(Config({ domains: [] }))
  assert.match(section.text(), /Таблица доменов пуста/)
})
