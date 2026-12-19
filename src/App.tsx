import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { current, isWon, move, newGame, nextIndex, undo, type Game, type Neighbors, type Puzzle } from './game'
import { arrivalTiming, LINGER_END, WORD_FADE } from './arrival'
import { NAME } from './config'
import { dismissHint, hintNeeded } from './hint'
import Result from './Result'
import Stage from './Stage'
import { temperature } from './temperature'
import Water from './Water'

type Data = { neighbors: Neighbors; puzzles: Puzzle[] }

async function load<T>(file: string): Promise<T> {
  const response = await fetch(import.meta.env.BASE_URL + file)
  if (!response.ok) throw new Error(`${file}: ${response.status}`)
  return response.json()
}

export default function App() {
  const [data, setData] = useState<Data>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    Promise.all([load<Neighbors>('neighbors.json'), load<Puzzle[]>('puzzles.json')])
      .then(([neighbors, puzzles]) => setData({ neighbors, puzzles }))
      .catch(() => setFailed(true))
  }, [])

  return (
    <>
      <main>
        {NAME && <p className="word">{NAME}</p>}
        {data ? <Board {...data} /> : <p>{failed ? '데이터를 불러오지 못했습니다. 새로고침해 주세요.' : '불러오는 중…'}</p>}
      </main>
      <footer>출처: 국립국어원 "한국어 학습용 어휘 목록"(공공누리 제1유형)</footer>
    </>
  )
}

function Board({ neighbors, puzzles }: Data) {
  const [round, setRound] = useState(() => ({ index: 0, game: newGame(puzzles[0]), from: -1, back: false }))
  const reduced = useReducedMotion()
  const { game } = round
  const word = current(game)
  const won = isWon(game)

  // 첫 방문 안내. 사라진 뒤에도 자리를 남겨 무대가 움직이지 않게 한다
  const [firstVisit] = useState(() => hintNeeded())
  const [moved, setMoved] = useState(false)
  useEffect(() => {
    if (game.moves === 0) return
    setMoved(true)
    dismissHint()
  }, [game.moves])

  const update = (change: (game: Game) => Game) =>
    setRound((r) => {
      const changed = change(r.game)
      if (changed === r.game) return r
      // from: 두 화면 중 앞선 화면에서, 다음 단어가 있던 이웃 자리
      const back = changed.moves === r.game.moves
      const [earlier, later] = back ? [changed, r.game] : [r.game, changed]
      return { ...r, game: changed, back, from: neighbors[current(earlier)].indexOf(current(later)) }
    })

  // 이동하면 누른 버튼이 사라지므로, 같은 자리의 새 버튼으로 키보드 포커스를 옮긴다
  const stage = useRef<HTMLDivElement>(null)
  const focusedSlot = useRef<string>(undefined)
  const pick = (choose: (words: string[]) => string) => {
    focusedSlot.current = (document.activeElement as HTMLElement | null)?.dataset.slot
    update((g) => move(g, choose(neighbors[current(g)]), neighbors))
  }
  useLayoutEffect(() => {
    if (focusedSlot.current === undefined) return
    const button = stage.current?.querySelector<HTMLElement>(
      `.node:not([inert]) [data-slot="${focusedSlot.current}"]`,
    )
    button?.focus({ preventScroll: true })
    focusedSlot.current = undefined
  }, [word])

  const next = () => {
    const index = nextIndex(puzzles.length, round.index)
    setRevealed(false)
    setRound({ index, game: newGame(puzzles[index]), from: -1, back: false })
  }

  // 도착 연출: 누르거나 키를 치면 바로 끝까지 보여준다
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    if (!won || revealed) return
    const finish = () => setRevealed(true)
    function onKey(e: KeyboardEvent) {
      // 결과를 보기도 전에 Enter/Space가 '새 문제'를 누르지 않게 첫 입력은 연출을 끝내는 데만 쓴다
      if (e.key === 'Enter' || e.key === ' ') e.preventDefault()
      finish()
    }
    // 움직임을 줄이면 짧은 페이드뿐이라, 입력을 붙잡는 시간도 그만큼만
    const timer = setTimeout(finish, (reduced ? WORD_FADE : arrivalTiming(game.trail.length).total) * 1000)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', finish)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', finish)
    }
  }, [won, revealed, reduced, game.trail.length])

  // autoFocus는 긴 경로에서 화면을 아래로 끌고 가므로 스크롤 없이 포커스만 준다
  const nextButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (won) nextButton.current?.focus({ preventScroll: true })
  }, [won])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[1-8]$/.test(e.key)) return
      pick((words) => words[Number(e.key) - 1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [neighbors])

  return (
    <>
      <Water level={temperature(neighbors, word, game.puzzle.target)} />
      <p className="status">
        <span>
          도착 <strong className="word goal">{game.puzzle.target}</strong>
        </span>
        <span>
          이동 <strong>{game.moves}</strong>
        </span>
      </p>
      {firstVisit && <p className={moved ? 'hint done' : 'hint'}>가까운 말을 밟고 건너가세요</p>}
      <p className="sr-only" aria-live="polite">
        {word}
      </p>
      {/* 무대와 결과를 같은 자리에 겹친다. 도착하면 무대가 흐려지고 결과가 나타난다. */}
      <div className="board">
        <div className={won && revealed ? 'gone' : undefined}>
          <motion.div
            initial={false}
            animate={{ opacity: won ? 0 : 1 }}
            transition={won ? { duration: 0.15, delay: reduced ? 0 : LINGER_END - 0.15 } : { duration: 0 }}
          >
            <Stage
              ref={stage}
              word={word}
              target={game.puzzle.target}
              neighbors={won ? [] : neighbors[word]}
              from={round.from}
              back={round.back}
              onPick={(to) => pick(() => to)}
            />
          </motion.div>
        </div>
        {won && (
          <Result trail={game.trail} shortest={game.puzzle.path} moves={game.moves} instant={revealed} />
        )}
      </div>
      {!won && (
        <p className="trail">
          지나온 경로:{' '}
          {game.trail.map((w, i) => (
            <Fragment key={i}>
              {i > 0 && ' → '}
              <span className="word">{w}</span>
            </Fragment>
          ))}
        </p>
      )}

      <div className="actions">
        {!won && (
          <button onClick={() => update(undo)} disabled={game.trail.length === 1}>
            되돌리기
          </button>
        )}
        <button ref={nextButton} onClick={next} onKeyDown={(e) => e.repeat && e.preventDefault()}>
          새 문제
        </button>
      </div>
    </>
  )
}
