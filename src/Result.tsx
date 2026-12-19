import { motion, useReducedMotion } from 'motion/react'
import { arrivalTiming, LINGER_END, WORD_FADE } from './arrival'

const FADE = 0.15 // prefers-reduced-motion

type Props = {
  trail: string[]
  shortest: string[]
  moves: number
  instant: boolean // 연출을 건너뛰고 끝 상태를 바로 보여준다
}

export default function Result({ trail, shortest, moves, instant }: Props) {
  const reduced = useReducedMotion() ?? false
  const { step, shortestAt } = arrivalTiming(trail.length)
  const best = shortest.length - 1
  const wordClass = (w: string) => (w === shortest[best] ? 'word goal' : 'word')

  // 자리는 처음부터 잡아 두고 opacity와 transform만 바꾼다
  const appear = (delay: number, x = 0) => ({
    initial: instant ? false : { opacity: 0, x: reduced ? 0 : x },
    animate: { opacity: 1, x: 0 },
    transition: reduced ? { duration: FADE } : { duration: WORD_FADE, delay },
  })

  return (
    // instant가 바뀌면 새로 만들어 진행 중인 애니메이션을 끝낸다
    <section className="result" key={String(instant)}>
      <motion.p role="status" {...appear(LINGER_END)}>
        {moves === best ? (
          <strong>가장 짧은 길로 도착했습니다! {moves}번</strong>
        ) : (
          `도착! ${moves}번 이동했습니다.`
        )}
      </motion.p>
      <motion.h2 {...appear(LINGER_END)}>내 경로 ({moves}번)</motion.h2>
      <ol className="path">
        {trail.map((word, i) => (
          <motion.li key={i} {...appear(LINGER_END + i * step, -8)}>
            <span className={wordClass(word)}>{word}</span>
          </motion.li>
        ))}
      </ol>
      <motion.div {...appear(shortestAt)}>
        <h2>최단 경로 ({best}번)</h2>
        <ol className="path">
          {shortest.map((word, i) => (
            <li key={i}>
              <span className={wordClass(word)}>{word}</span>
            </li>
          ))}
        </ol>
      </motion.div>
    </section>
  )
}
