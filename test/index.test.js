import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, Config } from '../lib/index.js'

function mount(config) {
  let section
  const routes = []
  const systemPrompt = {
    section(value) { section = value },
    assemble: async () => ({ sections: [] }),
  }
  const webServer = {
    register(route) { routes.push(route); return () => {} },
  }
  const ctx = {
    inject(_names, callback) {
      callback({ systemPrompt, webServer, effect(fn) { return fn() } })
    },
  }
  apply(ctx, config)
  return { section, routes }
}

test('apply: регистрирует секцию с order из конфига', () => {
  const { section } = mount(Config({ order: 12345 }))
  assert.equal(section.name, 'toolmap:manifest')
  assert.equal(section.order, 12345)
  assert.equal(section.interpolate, false)
})

test('apply: текст секции собирается из живого конфига', () => {
  const { section } = mount(Config({}))
  const text = section.text()
  assert.match(text, /## Инструментарий \(единый манифест\)/)
  assert.match(text, /\| Браузер \| mcp__playwright__browser_\* \|/)
  assert.match(text, /Nix: разово `nix shell nixpkgs#/)
  assert.match(text, /mcp__open-websearch__search/)
})

test('apply: текст не бросает на пустом списке доменов', () => {
  const { section } = mount(Config({ domains: [] }))
  assert.match(section.text(), /Таблица доменов пуста/)
})

test('apply: проба висит на точном пути /toolmap/probe и не кешируется', async () => {
  const { routes } = mount(Config({}))
  assert.equal(routes.length, 1)
  assert.equal(routes[0].kind, 'exact')
  assert.equal(routes[0].path, '/toolmap/probe')
  const response = await routes[0].resource(new Request('http://host/toolmap/probe'))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const body = await response.json()
  assert.equal(body.ok, true)
  assert.equal(body.present, false)
  assert.match(body.describe, /без toolmap:manifest/)
})
