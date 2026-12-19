import { test } from 'node:test'
import assert from 'node:assert/strict'
import { temperature } from './temperature'

// w0 → w1 → … → w8 한 방향 사슬
const chain = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`w${i}`, i < 8 ? [`w${i + 1}`] : []]))

test('도착에 가까울수록 따뜻해진다', () => {
  const levels = [8, 7, 6, 5, 4, 3, 2, 1, 0].map((i) => temperature(chain, `w${i}`, 'w8'))
  assert.deepEqual(levels, [4, 4, 3, 2, 1, 0, 0, 0, 0])
})

test('이웃 방향으로 갈 수 없으면 가장 차갑다', () => {
  assert.equal(temperature(chain, 'w5', 'w4'), 0)
})
