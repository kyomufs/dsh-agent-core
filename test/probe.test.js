import { test } from 'node:test'
import assert from 'node:assert/strict'
import { describeProbe, probeAssembly, SECTION } from '../lib/probe.js'

test('finds the section and computes its share', () => {
  const result = probeAssembly([
    { name: 'a', text: '1234' },
    { name: SECTION, text: '123456' },
  ])
  assert.equal(result.present, true)
  assert.equal(result.position, 2)
  assert.equal(result.total, 2)
  assert.equal(result.chars, 6)
  assert.equal(result.totalChars, 10)
  assert.match(describeProbe(result), /position 2 of 2/)
})

test('without the section reports how many sections were present', () => {
  const result = probeAssembly([{ name: 'a', text: 'x' }, { name: 'b', text: 'y' }])
  assert.equal(result.present, false)
  assert.equal(result.frozenByComplete, false)
  assert.match(describeProbe(result), /without toolmap:manifest/)
})

test('a single foreign section is recognized as a complete-prompt override', () => {
  const result = probeAssembly([{ name: 'preset', text: 'full' }])
  assert.equal(result.present, false)
  assert.equal(result.frozenByComplete, true)
  assert.match(describeProbe(result), /complete: true/)
})

test('empty assembly and junk do not throw', () => {
  for (const input of [undefined, null, [], 'x', {}]) {
    const result = probeAssembly(input)
    assert.equal(result.present, false)
    assert.equal(result.total, 0)
  }
})

test('a section with empty text is distinct from a missing section', () => {
  const result = probeAssembly([{ name: SECTION, text: '' }])
  assert.equal(result.present, true)
  assert.equal(result.chars, 0)
  assert.match(describeProbe(result), /Section is present but empty/)
})
