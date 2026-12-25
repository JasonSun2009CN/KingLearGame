import { useState } from 'react'
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  CornerUpLeft,
  Crown,
  RotateCcw,
  Sparkle,
} from 'lucide-react'
import { archives, numerals, type Archive as ArchiveData } from '../content'
import { add, blankArchive, useGame, type ArchiveWork } from '../game'
import { Action, ArchiveWin, ArtPanel, Frame, Option, ScreenBar } from './Shared'

function useArchive() {
  const { g, update } = useGame()
  const save = (changes: Partial<ArchiveWork>) =>
    update((s) => ({
      work: s.work.map((v, i) => (i === s.index ? { ...v, ...changes } : v)),
      ...(changes.won ? { seals: add(s.seals, s.index) } : {}),
    }))
  return [g.work[g.index], save] as const
}

export function Hint({ text }: { text?: string }) {
  if (!text) return null
  return (
    <div role="status" className="feedback wrong">
      <AlertTriangle size={18} />
      <span>{text}</span>
    </div>
  )
}

function Arrange({ data, finish }: { data: ArchiveData; finish: () => void }) {
  const [{ order: sequence }, save] = useArchive()
  const put = (order: number[]) => save({ order })
  const [wrong, mark] = useState(false)
  const labels = data.labels!,
    items = data.items!
  const check = () => {
    const result = data.order!.every((v, i) => v === sequence[i])
    if (result) finish()
    else mark(true)
  }
  function undo(i: number) {
    put(sequence.filter((value) => value !== i))
    mark(false)
  }
  return (
    <>
      <div className="order-slots">
        {labels.map((l, i) => (
          <button
            key={l}
            className={'order-slot ' + (sequence[i] != null ? 'filled' : '')}
            disabled={sequence[i] == null}
            onClick={() => undo(sequence[i])}
          >
            <span>{l}</span>
            <span>{items[sequence[i]] || '—'}</span>
            {sequence[i] != null && <CornerUpLeft size={16} />}
          </button>
        ))}
      </div>
      {sequence.length < items.length && (
        <div className="chips">
          {items.map(
            (it, i) =>
              !sequence.includes(i) && (
                <button className="plain-btn" key={it} onClick={() => put([...sequence, i])}>
                  {it}
                </button>
              ),
          )}
        </div>
      )}
      {wrong && <Hint text={data.hint} />}
      <div className="actions">
        <button
          className="subtle-btn"
          disabled={!sequence.length}
          onClick={() => {
            put([])
            mark(false)
          }}
        >
          <RotateCcw size={15} />
          Reset
        </button>
        <Action disabled={sequence.length !== items.length} onClick={check}>
          Check order
        </Action>
      </div>
    </>
  )
}

function Match({ data, finish }: { data: ArchiveData; finish: () => void }) {
  const [{ choice, order: matched }, save] = useArchive()
  const [wrong, mark] = useState(false)
  function attempt(i: number) {
    if (choice === i) {
      const next = add(matched, i)
      save({ order: next, choice: null })
      mark(false)
      if (next.length === data.items!.length) finish()
    } else mark(true)
  }
  return (
    <>
      <div className="match">
        <div className="stack">
          {data.items!.map((word, i) => (
            <Option
              key={i}
              disabled={matched.includes(i)}
              className={matched.includes(i) ? 'right' : ''}
              active={choice === i}
              onClick={() => {
                save({ choice: i })
                mark(false)
              }}
            >
              {matched.includes(i) && <Check size={15} />} {word}
            </Option>
          ))}
        </div>
        <div className="stack">
          {data.order!.map((i) => (
            <Option
              key={i}
              disabled={choice === null || matched.includes(i)}
              className={matched.includes(i) ? 'right' : ''}
              onClick={() => attempt(i)}
            >
              {matched.includes(i) && <Check size={15} />} {data.matches![i]}
            </Option>
          ))}
        </div>
      </div>
      <span className="quiet" aria-live="polite">
        {matched.length} of {data.items!.length} pairs matched
      </span>
      {wrong && <Hint text={data.hint} />}
    </>
  )
}

function Kingdom({ united }: { united: boolean }) {
  return (
    <svg
      className={'kingdom ' + (united ? 'one' : '')}
      role="img"
      aria-label={
        united
          ? 'Schematic of a proposed united kingdom'
          : 'Schematic of Scotland and England with separate governments'
      }
      viewBox="0 0 160 190"
    >
      <path
        d="M53 85 44 91 40 80 29 85 36 70 28 61 40 56 34 42 43 29 40 17 60 21 71 15 65 29 85 31 83 44 73 55 77 58 71 63 86 68 77 73 65 79Z"
        fill="#24736c"
      />
      <path
        d="M53 85 65 79 77 73 86 68 91 82 94 91 103 96 109 111 106 119 115 127 130 125 137 131 136 142 124 152 130 157 138 155 133 163 108 169 92 166 81 169 70 163 55 173 41 168 21 181 27 170 36 169 46 155 61 154 68 147 52 149 43 143 29 144 35 135 53 127 50 116 39 113 53 110 61 113 70 103 63 92 53 96Z"
        className="south"
      />
      {!united && (
        <path
          d="M53 85 65 79 77 73 86 68"
          fill="none"
          stroke="#fff9e2"
          strokeWidth="3"
          strokeDasharray="4 2"
        />
      )}
      <g stroke="#244761" fill="#244761" strokeWidth="1">
        <path d="M72 41H100M104 114H128" />
      </g>
      <g fontSize="12" fontWeight="650" fill="#173253">
        <text x="97" y="36">
          Scotland
        </text>
        <text x="112" y="109">
          England
        </text>
      </g>
      <Crown size={23} x={87} y={1} color="#81542d" fill="#f1c969" />
    </svg>
  )
}

function Compare({ data, finish }: { data: ArchiveData; finish: () => void }) {
  const [{ page }, save] = useArchive()
  const [wrong, mark] = useState(false)
  const maps = data.type === 'map'
  const entry = data.views![page]
  function turn(i: number) {
    save({ page: i })
    mark(false)
  }
  return (
    <>
      <div className="compare-tabs" role="group" aria-label={maps ? 'Map views' : 'Editions'}>
        {data.views!.map((v, i) => (
          <button
            key={v.label}
            className={page === i ? 'viewing' : ''}
            aria-pressed={page === i}
            onClick={() => turn(i)}
          >
            {v.label}
          </button>
        ))}
      </div>
      {maps ? (
        <div className="map-view">
          <Kingdom united={page === 1} />
          <div>
            <h3>{page ? 'Proposed union' : 'Union of the Crowns'}</h3>
            <p>{entry.text}</p>
            <small>Illustrative map</small>
          </div>
        </div>
      ) : (
        <div className="book-spread" key={page}>
          <div>
            <span>{'year' in entry ? String(entry.year) : ''}</span>
            <strong>{entry.label}</strong>
            <Sparkle size={18} />
          </div>
          <p>{entry.text}</p>
        </div>
      )}
      {page === 0 ? (
        <div className="actions">
          <button className="action" onClick={() => turn(1)}>
            {maps ? 'Compare maps' : 'Turn the page'} <ChevronRight size={18} />
          </button>
        </div>
      ) : (
        <>
          <p className="prompt">{data.prompt || 'Which was James’s ambition?'}</p>
          <div className="stack">
            {data.options!.map((answer, i) => (
              <Option
                num={String.fromCharCode(65 + i)}
                key={answer}
                onClick={() => (i === data.answer ? finish() : mark(true))}
              >
                {answer}
              </Option>
            ))}
          </div>
          {wrong && <Hint text={data.hint} />}
          <button className="subtle-btn" onClick={() => turn(0)}>
            <ChevronLeft size={15} />
            Compare again
          </button>
        </>
      )}
    </>
  )
}
export function Archive() {
  const { g, go } = useGame()
  const i = g.index,
    data = archives[i]
  const [{ won }, save] = useArchive()
  const done = () => save({ won: true })
  const exit = () => go('sky')
  return (
    <main className="scroll-pane">
      <section className="archive-sheet arrive">
        <ScreenBar label="Sky Archive" back={exit}>
          <span className="hud-count">Archive {i + 1} of 5</span>
        </ScreenBar>
        <div className="lesson paper">
          <aside
            className="lesson-art"
            style={{ transformOrigin: (i < 2 ? 'left' : i > 2 ? 'right' : 'center') + ' center' }}
          >
            <ArtPanel index={i} />
            <Frame />
            <span className="kicker">Archive {numerals[i]}</span>
            <h2>{data.title}</h2>
          </aside>
          <div className="lesson-copy">
            {won ? (
              <ArchiveWin i={i} onDone={exit} onReplay={() => save(blankArchive())} />
            ) : (
              <>
                <small className="kicker">
                  {data.title} · {numerals[i]} of V
                </small>
                <h1>{data.subtitle}</h1>
                <p>{data.intro}</p>
                <p className="prompt">{data.task}</p>
                {data.type === 'order' ? (
                  <Arrange data={data} finish={done} />
                ) : data.type === 'match' ? (
                  <Match data={data} finish={done} />
                ) : (
                  <Compare data={data} finish={done} />
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}
