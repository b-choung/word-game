import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type ReactNode, type Ref } from 'react'
import { exitPosition, neighborPosition, STAGE_HEIGHT, type Point } from './layout'

// 움직임 조절값(초). 마지막 단어까지 약 0.5초.
const GLIDE = [0.32, 0.72, 0, 1] as const // 튀지 않고 미끄러지며 멈춘다
const SLIDE = 0.45 // 남는 단어가 새 자리로
const EXIT = 0.3
const ENTER = 0.32
const ENTER_DELAY = 0.06
const STAGGER = 0.02
const FADE = 0.15 // prefers-reduced-motion

const CENTER = { x: 0, y: 0 }
const CENTER_SCALE = 2

type Props = {
  word: string
  neighbors: string[] // 도착하면 빈 배열
  vector: Point
  onPick: (word: string) => void
  ref: Ref<HTMLDivElement>
}

export default function Stage({ word, neighbors, vector, onPick, ref }: Props) {
  const reduced = useReducedMotion() ?? false
  // 단어를 key로 써서, 다음 화면에도 있는 단어는 같은 요소가 새 자리로 옮겨 간다.
  // 움직임을 줄인 경우에는 key를 화면마다 바꿔 제자리에서 페이드만 한다.
  const key = (w: string) => (reduced ? `${word}:${w}` : w)

  return (
    <div className="stage" style={{ height: STAGE_HEIGHT }} ref={ref}>
      <AnimatePresence initial={false} custom={vector}>
        <Node key={key(word)} position={CENTER} scale={CENTER_SCALE} delay={0} reduced={reduced}>
          <h1>{word}</h1>
        </Node>
        {neighbors.map((neighbor, i) => (
          <Node
            key={key(neighbor)}
            position={neighborPosition(i)}
            scale={1}
            delay={ENTER_DELAY + i * STAGGER}
            reduced={reduced}
          >
            <button
              data-slot={i}
              // detail > 1은 더블클릭의 두 번째 클릭. 키보드로 누르면 0이다.
              onClick={(e) => e.detail <= 1 && onPick(neighbor)}
              // Enter를 누르고 있어도 한 번만 이동
              onKeyDown={(e) => e.repeat && e.preventDefault()}
            >
              <kbd>{i + 1}</kbd>
              {neighbor}
            </button>
          </Node>
        ))}
      </AnimatePresence>
    </div>
  )
}

type NodeProps = { position: Point; scale: number; delay: number; reduced: boolean; children: ReactNode }

function Node({ position, scale, delay, reduced, children }: NodeProps) {
  const present = useIsPresent()
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
  }, [])

  const shown = { ...position, scale, opacity: 1 }
  return (
    <motion.div
      className="node"
      // 사라지는 중인 단어는 누를 수도, Tab으로 갈 수도 없다
      inert={!present}
      style={{ zIndex: position === CENTER ? 1 : 0 }}
      initial={reduced ? { ...shown, opacity: 0 } : { ...CENTER, scale: 0.8, opacity: 0 }}
      animate={{
        ...shown,
        transition: reduced
          ? { duration: 0, opacity: { duration: FADE } }
          : mounted.current
            ? { duration: SLIDE, ease: GLIDE }
            : { duration: ENTER, delay, ease: GLIDE },
      }}
      variants={{
        exit: (vector: Point) =>
          reduced
            ? { opacity: 0, transition: { duration: FADE } }
            : { ...exitPosition(position, vector), opacity: 0, transition: { duration: EXIT, ease: GLIDE } },
      }}
      exit="exit"
    >
      {children}
    </motion.div>
  )
}
