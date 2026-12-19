// words.txt + extra.txt → public/neighbors.json, public/puzzles.json
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pipeline } from '@huggingface/transformers'
import { parseWords, pickPuzzles, rng, shortestPaths, withReverse, type Word } from './lib'

const MODEL = 'Xenova/paraphrase-multilingual-mpnet-base-v2'
const DTYPE = 'fp32'
const PREFIX = '' // e5 계열만 'query: '가 필요하다
const K = 8
const QUOTA = { 4: 20, 5: 20, 6: 10 } // 최단 거리: 문제 수
const SEED = 1

function decode(path: string): string {
  const bytes = readFileSync(path)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('euc-kr').decode(bytes) // WHATWG euc-kr = CP949
  }
}

if (!existsSync('words.txt')) throw new Error('words.txt가 없습니다')
const words: Word[] = parseWords(decode('words.txt'))
const fromList = words.length
if (existsSync('extra.txt')) {
  const seen = new Set(words.map((w) => w.word))
  for (const line of decode('extra.txt').split(/\r?\n/)) {
    const word = line.trim()
    if (word && !seen.has(word)) {
      seen.add(word)
      words.push({ word, grade: null })
    }
  }
}
const names = words.map((w) => w.word)
const grades = Object.groupBy(words, (w) => w.grade ?? '없음')
console.log(`명사 ${fromList}개 + extra ${words.length - fromList}개`,
  Object.fromEntries(Object.entries(grades).map(([g, list]) => [g, list!.length])))
mkdirSync('data', { recursive: true })
mkdirSync('public', { recursive: true })
writeFileSync('data/words.json', JSON.stringify(words))

// 임베딩 캐시: 모델, 접두어, 단어 목록 중 하나라도 바뀌면 다시 계산
const key = createHash('sha256').update(JSON.stringify([MODEL, DTYPE, PREFIX, names])).digest('hex')
const cacheFile = `data/embeddings-${key.slice(0, 16)}.bin`
let vectors: Float32Array
if (existsSync(cacheFile)) {
  vectors = new Float32Array(new Uint8Array(readFileSync(cacheFile)).buffer)
  console.log(`임베딩 캐시 사용: ${cacheFile}`)
} else {
  const embed = await pipeline('feature-extraction', MODEL, { dtype: DTYPE })
  const chunks: Float32Array[] = []
  for (let i = 0; i < names.length; i += 64) {
    const batch = names.slice(i, i + 64).map((w) => PREFIX + w)
    const out = await embed(batch, { pooling: 'mean', normalize: true })
    chunks.push(Float32Array.from(out.data as Float32Array))
  }
  vectors = new Float32Array(chunks.reduce((n, c) => n + c.length, 0))
  chunks.reduce((offset, c) => (vectors.set(c, offset), offset + c.length), 0)
  writeFileSync(cacheFile, new Uint8Array(vectors.buffer))
}
const dim = vectors.length / names.length

// ponytail: O(n²) 전수 비교. 수천 단어는 몇 초면 되고, 수만 개가 되면 ANN 인덱스로.
const similarity = (i: number, j: number) => {
  let dot = 0
  for (let d = 0; d < dim; d++) dot += vectors[i * dim + d] * vectors[j * dim + d]
  return dot
}
const ranked = names.map((_, i) => {
  const scores: [number, number][] = []
  for (let j = 0; j < names.length; j++) if (i !== j) scores.push([similarity(i, j), j])
  scores.sort((a, b) => b[0] - a[0])
  return scores.slice(0, K * 2).map(([, j]) => j) // 뒤쪽은 B에서 빈자리를 채울 때 쓴다
})

const easy = words.filter((w) => w.grade === 'A').map((w) => w.word)
const toGraph = (lists: number[][]) =>
  Object.fromEntries(lists.map((list, i) => [names[i], list.map((j) => names[j])]))

/** A등급 방향 있는 순서쌍(자기 자신 제외)의 도달 불가 비율과 최단 거리 중앙값 */
function measure(graph: Record<string, string[]>) {
  const distances: number[] = []
  for (const start of easy) {
    const paths = shortestPaths(graph, start)
    for (const target of easy) {
      const path = paths.get(target)
      if (start !== target && path) distances.push(path.length - 1)
    }
  }
  distances.sort((a, b) => a - b)
  const mid = distances.length >> 1
  const median = distances.length % 2 ? distances[mid] : (distances[mid - 1] + distances[mid]) / 2
  return { unreachable: 1 - distances.length / (easy.length * (easy.length - 1)), median }
}

const graphs = {
  A: toGraph(ranked.map((list) => list.slice(0, K))),
  B: toGraph(withReverse(ranked, similarity)),
}
const results = { A: measure(graphs.A), B: measure(graphs.B) }
for (const name of ['A', 'B'] as const) {
  const { unreachable, median } = results[name]
  console.log(`[${name}] 도달 불가 ${(unreachable * 100).toFixed(2)}%, 거리 중앙값 ${median}`)
  for (const w of ['바다', '김치', '가게', '비', '사랑']) {
    const list = graphs[name][w]?.map((x) => (graphs.A[w].includes(x) ? x : `${x}*`))
    console.log(`  ${w}: ${list?.join(' ')}`)
  }
}
const chosen = results.B.unreachable < results.A.unreachable ? 'B' : 'A'
const neighbors = graphs[chosen]
const puzzles = pickPuzzles(neighbors, easy, QUOTA, rng(SEED))
const counts = Object.entries(QUOTA).map(([distance, need]) => {
  const got = puzzles.filter((p) => p.path.length - 1 === Number(distance)).length
  return { distance, need, got }
})
console.log(`${chosen} 선택. 문제 ${counts.map((c) => `거리 ${c.distance}: ${c.got}/${c.need}`).join(', ')}`)

if (counts.some((c) => c.got < c.need)) throw new Error('문제가 모자랍니다')
writeFileSync('public/neighbors.json', JSON.stringify(neighbors))
writeFileSync('public/puzzles.json', JSON.stringify(puzzles))
console.log(`문제 ${puzzles.length}개 저장`)
