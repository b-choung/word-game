import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseWords, pickPuzzles, rng, withReverse } from './lib'

test('parseWords: 명사만, 번호 제거, 가장 쉬운 등급', () => {
  const text = '순위\t단어\t품사\t풀이\t등급\r\n\r\n1\t가구03\t명\t\tC\r\n2\t가구04\t명\t\tB\r\n3\t가다01\t동\t\tA\r\n4\t것\t의\t\tA\r\n'
  assert.deepEqual(parseWords(text), [{ word: '가구', grade: 'B' }])
})

test('pickPuzzles: 거리별 개수, 쉬운 순서, 방향을 따르는 최단 경로, 단어 재사용 없음', () => {
  const chain = Array.from({ length: 40 }, (_, i) => `w${i}`)
  const graph = Object.fromEntries(chain.map((w, i) => [w, chain.slice(i + 1, i + 2)]))
  const puzzles = pickPuzzles(graph, chain, { 6: 1, 4: 3 }, rng(1))
  assert.deepEqual(puzzles.map((p) => p.path.length - 1), [4, 4, 4, 6])
  for (const p of puzzles) {
    assert.equal(chain.indexOf(p.target) - chain.indexOf(p.start), p.path.length - 1)
  }
  const ends = puzzles.flatMap((p) => [p.start, p.target])
  assert.equal(new Set(ends).size, ends.length)
})

test('withReverse: 역방향 2개를 넣고, 모자라면 다음 순위로 채운다', () => {
  // 0의 순위는 1..9. 10과 11은 0을 8위 안에 꼽지만 0의 상위 6개에는 없다.
  const ranked: number[][] = Array.from({ length: 12 }, () => [])
  ranked[0] = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  ranked[10] = [0]
  ranked[11] = [0]
  const similarity = (_: number, j: number) => -j
  assert.deepEqual(withReverse(ranked, similarity)[0], [1, 2, 3, 4, 5, 6, 10, 11])
  ranked[11] = []
  assert.deepEqual(withReverse(ranked, similarity)[0], [1, 2, 3, 4, 5, 6, 10, 7])
  ranked[10] = []
  assert.deepEqual(withReverse(ranked, similarity)[0], [1, 2, 3, 4, 5, 6, 7, 8])
})
