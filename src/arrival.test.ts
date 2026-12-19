import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arrivalTiming, LINGER_END, WORD_FADE } from './arrival'

test('경로가 길어도 2초를 넘지 않고, 최단 경로는 내 경로 다음에 나온다', () => {
  for (const words of [2, 5, 21, 200]) {
    const { step, shortestAt, total } = arrivalTiming(words)
    assert.ok(total <= 2)
    assert.ok(shortestAt >= LINGER_END + step * (words - 1) + WORD_FADE - 1e-9)
  }
})
