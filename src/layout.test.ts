import { test } from 'node:test'
import assert from 'node:assert/strict'
import { exitPosition, moveVector, neighborPosition, STAGE_HEIGHT } from './layout'

const all = Array.from({ length: 8 }, (_, i) => neighborPosition(i))
// 가장 긴 단어(5글자)를 넣었을 때의 크기보다 여유 있게 잡은 값
const button = { x: 0, y: 0, w: 110, h: 44 }
const center = { x: 0, y: 0, w: 184, h: 60 }

test('가까운 순위일수록 안쪽에 있다', () => {
  const distances = all.map((p) => Math.hypot(p.x, p.y))
  assert.deepEqual(distances, [...distances].sort((a, b) => a - b))
})

test('375px 화면(내용 폭 343px)에서 겹치지도 벗어나지도 않는다', () => {
  const boxes = [center, ...all.map((p) => ({ ...button, ...p }))]
  boxes.forEach((a, i) => {
    assert.ok(Math.abs(a.x) + a.w / 2 <= 343 / 2)
    assert.ok(Math.abs(a.y) + a.h / 2 <= STAGE_HEIGHT / 2)
    for (const b of boxes.slice(i + 1)) {
      assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2)
    }
  })
})

test('사라지는 단어는 누른 방향의 반대로 밀려난다', () => {
  const vector = moveVector(['a', 'b'], 'b') // 오른쪽 위
  const to = exitPosition({ x: 0, y: 0 }, vector)
  assert.ok(to.x < 0 && to.y > 0)
})

test('화면에 없던 단어로 바뀌면 밀려나지 않는다', () => {
  assert.deepEqual(exitPosition({ x: 3, y: 4 }, moveVector(['a'], 'z')), { x: 3, y: 4 })
})
