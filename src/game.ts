import type { Puzzle } from '../scripts/lib'

export type { Puzzle }
export type Neighbors = Record<string, string[]>
export type Game = { puzzle: Puzzle; trail: string[]; moves: number }

export const newGame = (puzzle: Puzzle): Game => ({ puzzle, trail: [puzzle.start], moves: 0 })

export const current = (game: Game) => game.trail[game.trail.length - 1]

export const isWon = (game: Game) => current(game) === game.puzzle.target

export function move(game: Game, word: string, neighbors: Neighbors): Game {
  if (isWon(game) || !neighbors[current(game)]?.includes(word)) return game
  return { ...game, trail: [...game.trail, word], moves: game.moves + 1 }
}

/** 한 단계 되돌리기. 이동 횟수는 줄지 않는다. */
export function undo(game: Game): Game {
  if (isWon(game) || game.trail.length === 1) return game
  return { ...game, trail: game.trail.slice(0, -1) }
}

/** previous가 아닌 문제를 고른다. */
export function pickIndex(count: number, previous: number | null, random = Math.random): number {
  if (previous === null || count < 2) return Math.floor(random() * count)
  const i = Math.floor(random() * (count - 1))
  return i < previous ? i : i + 1
}
