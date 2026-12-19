export type Grade = 'A' | 'B' | 'C'
export type Word = { word: string; grade: Grade | null } // null: extra.txt에서 온 단어
export type Puzzle = { start: string; target: string; path: string[] }

/** 국립국어원 목록(탭 구분: 순위, 단어, 품사, 풀이, 등급)에서 명사만 뽑는다. */
export function parseWords(text: string): Word[] {
  const best = new Map<string, Grade>()
  for (const line of text.split(/\r?\n/)) {
    const [rank, raw, pos, , grade] = line.split('\t')
    if (!/^\d+$/.test(rank) || pos !== '명') continue // '의'(의존), '고'(고유)는 여기서 빠진다
    const word = raw.trim().replace(/\d+$/, '')
    if (!/^[가-힣]+$/.test(word) || !/^[ABC]$/.test(grade)) throw new Error(`예상 밖의 행: ${line}`)
    const prev = best.get(word)
    if (!prev || grade < prev) best.set(word, grade as Grade)
  }
  return [...best].map(([word, grade]) => ({ word, grade }))
}

/** 시드 고정 난수 (mulberry32) */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: T[], random: () => number): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** 방향 그래프 BFS. 도달 가능한 모든 노드까지의 최단 경로를 돌려준다. */
export function shortestPaths(graph: Record<string, string[]>, start: string): Map<string, string[]> {
  const paths = new Map([[start, [start]]])
  const queue = [start]
  for (let i = 0; i < queue.length; i++) {
    for (const next of graph[queue[i]] ?? []) {
      if (paths.has(next)) continue
      paths.set(next, [...paths.get(queue[i])!, next])
      queue.push(next)
    }
  }
  return paths
}

/**
 * 거리별 개수(quota)만큼 문제를 고른다. 짧은 거리부터 채우므로 결과는 쉬운 순서다.
 * 출발/도착은 candidates에서만, 한 단어는 한 문제에만 쓴다.
 */
export function pickPuzzles(
  graph: Record<string, string[]>,
  candidates: string[],
  quota: Record<number, number>,
  random: () => number,
): Puzzle[] {
  const used = new Set<string>()
  const puzzles: Puzzle[] = []
  const starts = shuffle(candidates, random)
  // 숫자 키는 항상 오름차순으로 순회된다
  for (const [distance, count] of Object.entries(quota)) {
    let found = 0
    for (const start of starts) {
      if (found === count) break
      if (used.has(start)) continue
      const paths = shortestPaths(graph, start)
      const targets = candidates.filter((w) => !used.has(w) && paths.get(w)?.length === Number(distance) + 1)
      if (!targets.length) continue
      const target = targets[Math.floor(random() * targets.length)]
      used.add(start).add(target)
      puzzles.push({ start, target, path: paths.get(target)! })
      found++
    }
  }
  return puzzles
}

/**
 * 가까운 6개 + 나를 가까운 8개 안에 꼽은 단어 중 가장 유사한 2개.
 * 모자라면 다음으로 가까운 단어로 채운다. ranked[i]는 i와 가까운 순서(8개보다 넉넉히).
 */
export function withReverse(ranked: number[][], similarity: (a: number, b: number) => number): number[][] {
  const reverse: number[][] = ranked.map(() => [])
  ranked.forEach((list, from) => list.slice(0, 8).forEach((to) => reverse[to].push(from)))
  return ranked.map((list, i) => {
    const near = list.slice(0, 6)
    const back = reverse[i]
      .filter((j) => !near.includes(j))
      .sort((a, b) => similarity(i, b) - similarity(i, a))
      .slice(0, 2)
    const picked = [...near, ...back]
    for (const j of list) if (picked.length < 8 && !picked.includes(j)) picked.push(j)
    return picked
  })
}
