import { useEffect, useState } from 'react'
import { current, isWon, move, newGame, nextIndex, undo, type Game, type Neighbors, type Puzzle } from './game'
import { neighborPosition, STAGE_HEIGHT } from './layout'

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
        {data ? <Board {...data} /> : <p>{failed ? '데이터를 불러오지 못했습니다. 새로고침해 주세요.' : '불러오는 중…'}</p>}
      </main>
      <footer>출처: 국립국어원 "한국어 학습용 어휘 목록"(공공누리 제1유형)</footer>
    </>
  )
}

function Board({ neighbors, puzzles }: Data) {
  const [round, setRound] = useState(() => ({ index: 0, game: newGame(puzzles[0]) }))
  const { game } = round
  const word = current(game)
  const won = isWon(game)

  const update = (change: (game: Game) => Game) => setRound((r) => ({ ...r, game: change(r.game) }))
  const next = () => {
    const index = nextIndex(puzzles.length, round.index)
    setRound({ index, game: newGame(puzzles[index]) })
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[1-8]$/.test(e.key)) return
      update((g) => move(g, neighbors[current(g)][Number(e.key) - 1], neighbors))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [neighbors])

  return (
    <>
      <p className="status">
        <span>
          도착 <strong>{game.puzzle.target}</strong>
        </span>
        <span>
          이동 <strong>{game.moves}</strong>
        </span>
      </p>
      <div className="stage" style={{ height: STAGE_HEIGHT }}>
        <div className="node">
          <h1 aria-live="polite">{word}</h1>
        </div>
        {!won &&
          neighbors[word].map((neighbor, i) => (
            // key를 자리 번호로 두어, 이동한 뒤에도 키보드 포커스가 남게 한다
            <div
              key={i}
              className="node"
              style={{ transform: `translate(${neighborPosition(i).x}px, ${neighborPosition(i).y}px)` }}
            >
              <button onClick={() => update((g) => move(g, neighbor, neighbors))}>
                <kbd>{i + 1}</kbd>
                {neighbor}
              </button>
            </div>
          ))}
      </div>

      {won ? (
        <section className="result">
          <p role="status">도착! {game.moves}번 이동했습니다.</p>
          <div className="paths">
            <Path title="내 경로" moves={game.moves} words={game.trail} />
            <Path title="최단 경로" moves={game.puzzle.path.length - 1} words={game.puzzle.path} />
          </div>
        </section>
      ) : (
        <p className="trail">지나온 경로: {game.trail.join(' → ')}</p>
      )}

      <div className="actions">
        {!won && (
          <button onClick={() => update(undo)} disabled={game.trail.length === 1}>
            되돌리기
          </button>
        )}
        <button onClick={next} autoFocus={won} key={won ? 'won' : 'playing'}>
          새 문제
        </button>
      </div>
    </>
  )
}

function Path({ title, moves, words }: { title: string; moves: number; words: string[] }) {
  return (
    <div>
      <h2>
        {title} ({moves}번)
      </h2>
      <ol>
        {words.map((w, i) => (
          <li key={i}>{w}</li>
        ))}
      </ol>
    </div>
  )
}
