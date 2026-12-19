import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dismissHint, hintNeeded } from './hint'

test('한 번 이동한 뒤의 방문에는 안내를 보여주지 않는다', () => {
  const saved = new Map<string, string>()
  const storage = () => ({
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
  })
  assert.equal(hintNeeded(storage), true)
  dismissHint(storage)
  assert.equal(hintNeeded(storage), false)
})

test('저장소를 쓸 수 없어도 멈추지 않는다', () => {
  const blocked = () => {
    throw new Error('SecurityError')
  }
  assert.equal(hintNeeded(blocked), true)
  dismissHint(blocked)
})
