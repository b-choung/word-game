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

/** 문제는 쉬운 순서로 저장돼 있어 차례대로 낸다. 마지막 다음은 처음. */
export const nextIndex = (count: number, index: number) => (index + 1) % count
