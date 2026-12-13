import { test } from 'node:test'
import assert from 'node:assert/strict'
import { describeProbe, probeAssembly, SECTION } from '../lib/probe.js'

test('находит секцию и считает её долю', () => {
  const result = probeAssembly([
    { name: 'a', text: '1234' },
    { name: SECTION, text: '123456' },
  ])
  assert.equal(result.present, true)
  assert.equal(result.position, 2)
  assert.equal(result.total, 2)
  assert.equal(result.chars, 6)
  assert.equal(result.totalChars, 10)
  assert.match(describeProbe(result), /позиция 2 из 2/)
})

test('без секции сообщает, сколько было секций', () => {
  const result = probeAssembly([{ name: 'a', text: 'x' }, { name: 'b', text: 'y' }])
  assert.equal(result.present, false)
  assert.equal(result.frozenByComplete, false)
  assert.match(describeProbe(result), /без toolmap:manifest/)
})

test('одна чужая секция распознаётся как подмена complete-промптом', () => {
  const result = probeAssembly([{ name: 'preset', text: 'full' }])
  assert.equal(result.present, false)
  assert.equal(result.frozenByComplete, true)
  assert.match(describeProbe(result), /complete: true/)
})

test('пустая сборка и мусор не бросают', () => {
  for (const input of [undefined, null, [], 'x', {}]) {
    const result = probeAssembly(input)
    assert.equal(result.present, false)
    assert.equal(result.total, 0)
  }
})

test('секция с пустым текстом отличается от отсутствия', () => {
  const result = probeAssembly([{ name: SECTION, text: '' }])
  assert.equal(result.present, true)
  assert.equal(result.chars, 0)
  assert.match(describeProbe(result), /текст пустой/)
})
