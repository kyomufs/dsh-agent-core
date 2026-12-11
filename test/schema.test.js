import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Config } from '../lib/schema.js'
import { defaultConfig } from '../lib/defaults.js'
import { renderShort } from '../lib/render.js'

test('Config: пустой конфиг даёт заводские значения', () => {
  const cfg = Config({})
  assert.equal(cfg.order, 18000)
  assert.equal(cfg.domains.get().length, defaultConfig().domains.length)
  assert.deepEqual(cfg.rules.get(), defaultConfig().rules)
  assert.equal(cfg.nix.get().persistent, defaultConfig().nix.persistent)
  assert.equal(cfg.install.get().length, defaultConfig().install.length)
  assert.match(renderShort(defaultConfig()), /\| Домен \|/)
})

test('Config: неверный тип отвергается', () => {
  assert.throws(() => Config({ domains: 'нет' }), /expected array/)
  assert.throws(() => Config({ order: 'x' }), /expected number/)
})

test('Config: volatile-поле сохраняет ссылку и отдаёт новое значение', () => {
  const cfg = Config({ header: 'A' })
  const ref = cfg.header
  assert.equal(ref.get(), 'A')
  assert.ok(Object.isFrozen(cfg.domains.get()))
})

test('Config: частичный домен дополняется fallback', () => {
  const cfg = Config({ domains: [{ domain: 'd', tool: 't' }] })
  assert.equal(cfg.domains.get()[0].fallback, '—')
  assert.equal(cfg.domains.get()[0].when, '')
})
