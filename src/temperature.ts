import { shortestPaths } from '../scripts/lib'
import type { Neighbors } from './game'

/**
 * 지금 단어에서 도착 단어까지의 최단 거리를 0(차가움)~4(따뜻함)로 바꾼다.
 * 거리 1 이하 4, 2는 3, 3은 2, 4~5는 1, 6 이상이거나 갈 수 없으면 0.
 */
export function temperature(neighbors: Neighbors, word: string, target: string): number {
  const path = shortestPaths(neighbors, word).get(target)
  const distance = path ? path.length - 1 : Infinity
  if (distance <= 1) return 4
  if (distance <= 3) return 5 - distance
  return distance <= 5 ? 1 : 0
}
