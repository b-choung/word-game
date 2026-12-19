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

/** 사라지는 단어는 이동 반대 방향으로 밀려난다. */
export const exitPosition = (from: Point, vector: Point): Point => ({
  x: from.x - vector.x * 0.6,
  y: from.y - vector.y * 0.6,
})

const CENTER = { x: 0, y: 0 }

/** 새로 나타나는 단어의 출발점. 되돌릴 때는 밀려났던 쪽에서 돌아온다. */
export const enterPosition = (back: boolean, to: Point, vector: Point): Point =>
  back ? exitPosition(to, vector) : CENTER

/** 사라지는 단어의 도착점. 되돌릴 때는 퍼져 나왔던 가운데로 모인다. */
export const leavePosition = (back: boolean, from: Point, vector: Point): Point =>
  back ? CENTER : exitPosition(from, vector)
