import { test } from 'node:test'
import assert from 'node:assert/strict'
import { current, isWon, move, newGame, nextIndex, undo } from './game'

const neighbors = { a: ['b'], b: ['c', 'a'], c: ['a'] }
const start = newGame({ start: 'a', target: 'c', path: ['a', 'b', 'c'] })

test('이웃으로만 이동한다', () => {
  assert.equal(move(start, 'c', neighbors), start)
  const next = move(start, 'b', neighbors)
  assert.equal(current(next), 'b')
  assert.equal(next.moves, 1)
})

test('되돌려도 이동 횟수는 그대로, 출발점에서는 아무 일도 없다', () => {
  assert.equal(undo(start), start)
  const back = undo(move(start, 'b', neighbors))
  assert.deepEqual(back.trail, ['a'])
  assert.equal(back.moves, 1)
})

test('도착한 뒤에는 이동도 되돌리기도 안 된다', () => {
  const won = move(move(start, 'b', neighbors), 'c', neighbors)
  assert.ok(isWon(won))
  assert.equal(move(won, 'a', neighbors), won)
  assert.equal(undo(won), won)
})

test('새 문제는 저장된 순서대로, 마지막 다음은 처음', () => {
  assert.equal(nextIndex(3, 0), 1)
  assert.equal(nextIndex(3, 2), 0)
})
