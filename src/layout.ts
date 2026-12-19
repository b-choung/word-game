/** 무대 높이(px). 가장 바깥 단어까지 들어간다. */
export const STAGE_HEIGHT = 384

// 읽는 순서대로. 앞의 넷은 가운데에서 가까운 옆자리, 뒤의 넷은 먼 위아래 자리.
const SLOTS = [
  [-115, -80], [115, -80], [-115, 80], [115, 80],
  [-62, -165], [62, -165], [-62, 165], [62, 165],
]

/**
 * index번째 이웃의 위치(무대 중심 기준 px).
 * 자리들은 세로로 긴 타원(약 127×189) 위에 있고, 앞 순위(가까운 단어)일수록 안쪽으로 당긴다.
 * JSON에 유사도가 없어 이웃 순서를 쓴다.
 */
export function neighborPosition(index: number) {
  const [x, y] = SLOTS[index]
  const pull = 0.86 + 0.02 * index
  return { x: x * pull, y: y * pull }
}

export type Point = { x: number; y: number }

/** 이동 방향: 누른 단어가 있던 자리. 화면에 없던 단어로 바뀌면 방향이 없다. */
export function moveVector(neighbors: string[], word: string): Point {
  const index = neighbors.indexOf(word)
  return index < 0 ? { x: 0, y: 0 } : neighborPosition(index)
}

/** 사라지는 단어는 이동 반대 방향으로 밀려난다. */
export const exitPosition = (from: Point, vector: Point): Point => ({
  x: from.x - vector.x * 0.6,
  y: from.y - vector.y * 0.6,
})
