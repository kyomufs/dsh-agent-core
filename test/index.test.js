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

test('apply: registers the section with the configured order', () => {
  const { section } = mount(Config({ order: 12345 }))
  assert.equal(section.name, 'toolmap:manifest')
  assert.equal(section.order, 12345)
  assert.equal(section.interpolate, false)
})

test('apply: section text is built from the live config', () => {
  const { section } = mount(Config({}))
  const text = section.text()
  assert.match(text, /## Tooling manifest/)
  assert.match(text, /\| Browser \| mcp__playwright__browser_\* \|/)
  assert.match(text, /Nix: one-off `nix shell nixpkgs#/)
  assert.match(text, /mcp__open-websearch__search/)
})

test('apply: empty domain list does not throw', () => {
  const { section } = mount(Config({ domains: [] }))
  assert.match(section.text(), /Domain table is empty/)
})

test('apply: probe is mounted on the exact /toolmap/probe route and is not cached', async () => {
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
  assert.match(body.describe, /without toolmap:manifest/)
})
