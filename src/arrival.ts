// 도착 화면의 시간표(초). 도착한 순간부터 2초 안에 끝난다.
export const LINGER_END = 0.85 // 도착 단어가 가운데로 온 뒤(0.45) 0.4초 머문다
export const WORD_FADE = 0.2

/** 내 경로를 한 단어씩 그린 뒤 최단 경로를 보여준다. 긴 경로일수록 간격이 촘촘하다. */
export function arrivalTiming(words: number) {
  const step = Math.min(0.12, 0.7 / Math.max(1, words - 1))
  const shortestAt = LINGER_END + step * (words - 1) + WORD_FADE
  return { step, shortestAt, total: shortestAt + WORD_FADE }
}
