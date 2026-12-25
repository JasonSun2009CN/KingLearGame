import { useState } from 'react'
import { Check, Crown, Coins, Gem, Scissors, Sparkle, Undo2 } from 'lucide-react'
import { correct, quotation, quotes, scenes, type Puzzle } from '../content'
import { toggle, useGame } from '../game'
import { Action, Option, Quote, ScreenBar } from './Shared'
import { Hint } from './Archive'

function DivideMap({ answer, onPick }: { answer: number[]; onPick: (value: number) => void }) {
  const a = answer.includes(0)
  const b = answer.includes(1)
  return (
    <div className="divide">
      <svg viewBox="0 0 500 200" aria-hidden="true" className="divide-map">
        <defs>
          <pattern
            id="hatch"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <line x1="1" y1="1" x2="1" y2="6" stroke="#674421" strokeWidth="1" opacity=".19" />
          </pattern>
          <g id="forest" fill="#325647">
            <path d="M0 0 7-14 14 0H9V5H5V0Z M14 1 20-9 26 1H22V6H18V1Z" />
          </g>
          <g id="mountain" fill="#ad8651" stroke="#6e5132" strokeWidth="1.2">
            <path d="M0 0 15-24 32 0ZM22 0 35-16 47 0Z" />
            <path fill="#fff0cb" d="M10-16 15-24 21-15 15-17Z" />
          </g>
        </defs>
        <path d="M30 100H470 M250 15V185" stroke="#a98547" strokeDasharray="5 6" />
        <g stroke="#735534" strokeWidth="2.5" strokeLinejoin="round">
          <g
            style={{
              transform: a ? 'translate(-15px,6px) rotate(-2deg)' : 'none',
              transformOrigin: '100px 100px',
            }}
          >
            <path
              fill={a ? '#b57353' : '#dcc38d'}
              d="M174 35 110 48 94 40 48 50 70 65 30 100 55 119 31 154 73 152 104 183 136 169 161 173 192 139 161 110 193 79Z"
            />
            <path fill="url(#hatch)" stroke="none" d="M132 66 92 52 56 99 88 135 103 151 150 150 152 119Z" />
            <use href="#mountain" x="86" y="90" />
            <use href="#forest" x="114" y="139" />
          </g>
          <g style={{ transform: a && b ? 'translate(1px,-6px)' : 'none' }}>
            <path
              fill={a || b ? '#87a494' : '#dcc38d'}
              d="M174 35 204 25 228 43 254 24 294 32 327 48 300 89 342 122 314 173 290 167 253 185 222 164 161 173 192 139 161 110 193 79Z"
            />
            <path fill="none" stroke="#4191aa" d="M268 177Q249 162 253 149T237 115 260 64 257 34" />
            <use href="#forest" x="204" y="123" />
            <use href="#mountain" x="252" y="84" />
          </g>
          <g
            style={{
              transform: b ? 'translate(14px,3px) rotate(3deg)' : 'none',
              transformOrigin: '400px 100px',
            }}
          >
            <path
              fill={b ? '#c99c4f' : '#dcc38d'}
              d="M327 48 370 36 387 50 414 34 458 62 439 98 474 113 454 153 409 144 391 170 342 153 314 173 342 122 300 89Z"
            />
            <use href="#forest" x="390" y="80" />
            <use href="#mountain" x="360" y="130" />
          </g>
        </g>
        {!a && (
          <path
            d="M174 35 193 79 161 110 192 139 161 173"
            fill="none"
            stroke="#fff5d3"
            strokeWidth="5"
            strokeDasharray="7 6"
          />
        )}
        {!b && (
          <path
            d="M327 48 300 89 342 122 314 173"
            fill="none"
            stroke="#fff5d3"
            strokeWidth="5"
            strokeDasharray="7 6"
          />
        )}
        <Crown x="220" y="47" width="32" height="30" color="#81531b" fill="#f4d986" />
      </svg>
      {[0, 1].map((i) => (
        <button
          className={'divide-btn ' + (answer.includes(i) ? 'split' : '')}
          key={i}
          disabled={answer.includes(i)}
          onClick={() => onPick(i)}
          aria-label={i ? 'Trace the right boundary' : 'Trace the left boundary'}
        >
          {answer.includes(i) ? <Check /> : <Scissors />}
        </button>
      ))}
    </div>
  )
}

function Scales({ data, answer, pick }: { data: Puzzle; answer: number[]; pick: (i: number) => void }) {
  return (
    <>
      <div className={'scales ' + (answer.length === 1 ? 'tilted' : '')}>
        <svg className="balance" viewBox="0 0 420 115" aria-hidden="true">
          <path
            d="M210 11 199 107 174 110H246L221 107 210 11Z"
            fill="#a07438"
            stroke="#6b4523"
            strokeWidth="2"
          />
          <g className="beam" stroke="#815223" fill="none">
            <path d="M73 26H347" strokeWidth="7" strokeLinecap="round" />
            {[74, 346].map((x) => (
              <g key={x}>
                <path d={'M' + x + ' 26l-50 48h100Z'} strokeWidth="2" />
                <path d={'M' + (x - 54) + ' 74 q54 45 108 0Z'} strokeWidth="2" fill="#e8b762" />
              </g>
            ))}
          </g>
          <circle cx="210" cy="26" r="12" fill="#ffe7a1" stroke="#704425" strokeWidth="3" />
        </svg>
        <div className="pan-labels">
          {data.targets!.map((target, i) => (
            <div key={i} className={answer.length === i ? 'choosing' : ''}>
              <strong>{target}</strong>
              <small>{data.items![answer[i]] || 'Choose a weight'}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="chips">
        {data.items!.map((item, i) => (
          <button className="plain-btn" key={item} disabled={answer.includes(i)} onClick={() => pick(i)}>
            {i ? <Coins size={18} /> : <Gem size={18} />} {item}
          </button>
        ))}
      </div>
    </>
  )
}

export function PuzzleView({ back, next }: { back: () => void; next: () => void }) {
  const { g, chapter } = useGame()
  const state = g.story[g.index]
  const scene = scenes[g.index]
  const data = scene.puzzle
  const [answer, setAnswer] = useState<number[]>([])
  const [wrong, mark] = useState(false)
  const solved = state.decision != null
  const words = (data.quote && quotes[data.quote][2].split(' ')) || []
  function judge(ok: boolean, decision = 0) {
    if (ok) chapter({ decision })
    else mark(true)
  }
  function pick(i: number) {
    mark(false)
    const values = toggle(answer, i)
    if (data.type === 'divide' && values.length === 2) judge(true)
    if (data.type === 'compare' && values.length > 2) return
    setAnswer(values)
  }
  function reset() {
    mark(false)
    setAnswer([])
  }
  return (
    <main className="scroll-pane">
      <section className="puzzle quiz-sheet arrive">
        <ScreenBar label="Previous line" back={back}>
          <span className="hud-count">1.1 · {scene.title}</span>
        </ScreenBar>
        <div className="paper">
          <small className="kicker">
            {solved
              ? data.type === 'choice'
                ? 'In Shakespeare’s text'
                : 'What you noticed'
              : data.type === 'choice'
                ? 'A choice in the court'
                : 'Witness challenge'}
          </small>
          <h1>{data.title}</h1>
          {solved ? (
            <div className="reveal" role="status">
              {data.type === 'choice' ? (
                <>
                  <p className="chosen">Your choice · {data.options![state.decision!]}</p>
                  <Quote id={data.actual!} />
                  <p>{data.outcomes![state.decision!]}</p>
                </>
              ) : data.type === 'divide' ? (
                <DivideMap answer={[0, 1]} onPick={() => {}} />
              ) : data.type === 'tag' ? (
                <Quote id={data.quote!} />
              ) : data.type === 'scales' ? (
                <Quote id="dowry" />
              ) : (
                <Quote id="together" />
              )}
              <p>{data.reveal}</p>
              <div className="actions">
                {data.type === 'choice' && (
                  <button className="subtle-btn" onClick={() => chapter({ decision: undefined })}>
                    <Undo2 size={16} />
                    Try another choice
                  </button>
                )}
                <Action onClick={next}>Return to the play</Action>
              </div>
            </div>
          ) : (
            <>
              <p>{data.intro}</p>
              <p className="prompt">{data.task}</p>
              {data.type === 'tag' && (
                <div className="tag-line">
                  {words.map((word, i) => (
                    <button
                      key={i}
                      className={answer[0] === i ? 'mistaken' : ''}
                      onClick={() => {
                        setAnswer([i])
                        judge(word === data.target)
                      }}
                    >
                      {word}
                    </button>
                  ))}
                </div>
              )}
              {data.type === 'divide' && <DivideMap answer={answer} onPick={pick} />}
              {data.type === 'choice' && (
                <>
                  <Quote id={data.quote!} />
                  <div className="stack">
                    {data.options!.map((op, i) => (
                      <Option key={i} num={String.fromCharCode(65 + i)} onClick={() => judge(true, i)}>
                        {op}
                      </Option>
                    ))}
                  </div>
                </>
              )}
              {data.type === 'scales' && <Scales data={data} answer={answer} pick={pick} />}
              {data.type === 'compare' && (
                <div className="compare-lines">
                  {data.quotes!.map((id, i) => (
                    <Option key={i} active={answer.includes(i)} onClick={() => pick(i)}>
                      {quotation(id)}
                    </Option>
                  ))}
                </div>
              )}
              {wrong && <Hint text={data.hint} />}
              {['scales', 'compare'].includes(data.type) && (
                <div className="actions">
                  <button className="subtle-btn" disabled={!answer.length} onClick={reset}>
                    <Undo2 size={16} />
                    Reset
                  </button>
                  <Action
                    disabled={answer.length !== 2}
                    onClick={() =>
                      judge(correct(data.type === 'compare' ? [...answer].sort() : answer, data.order!))
                    }
                  >
                    Check {data.type === 'scales' ? 'weights' : 'lines'}
                  </Action>
                </div>
              )}
              {data.type === 'divide' && (
                <p className="quiet row">
                  <Sparkle size={16} />
                  {answer.length === 1 ? data.hint : 'One kingdom · two boundaries · three shares'}
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  )
}
