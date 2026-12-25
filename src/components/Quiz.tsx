import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, CircleAlert, RotateCcw, Sparkle, Undo2 } from 'lucide-react'
import { asArray, chapterName, correct, insertQuotes, questions, responseText, targetScore } from '../content'
import {
  advanceRun,
  errors,
  firstRight,
  patchRun,
  quizIds,
  startRun,
  submitRun,
  toggle,
  useGame,
} from '../game'
import { Action, Option, ScreenBar } from './Shared'

export function Quiz({ lane }: { lane: string }) {
  const { g, update, go, chapter } = useGame()
  const ref = useRef<HTMLElement>(null)
  const run = g.quizzes[lane]
  const sky = lane === 'p'
  useEffect(() => {
    if (!run) update((s) => startRun(s, lane))
  }, [lane, run])
  useEffect(() => {
    if (run) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [run?.cursor, run?.submitted])
  if (!run) return null
  const { selection, submitted, earned, done, cursor, queue } = run
  const total = quizIds(lane).length,
    target = targetScore(lane)
  const id = queue[cursor]
  const q = questions[id]
  const ordering = Array.isArray(q?.answer)
  const echo = !!id && (id[0] !== lane || queue.indexOf(id) < cursor)
  const count = queue
    .slice(0, cursor + 1)
    .filter((val, i) => val[0] === lane && queue.indexOf(val) === i).length
  const first = firstRight(g, lane)
  const select = (i: number) => update(patchRun(g, run, { selection: ordering ? toggle(selection, i) : [i] }))
  const back = () => (sky ? go('sky') : chapter({ phase: 'notes' }))
  const next = () => (sky ? go('fall') : chapter({ phase: 'write' }))
  return (
    <main className="scroll-pane">
      <section className="quiz-sheet arrive" ref={ref}>
        <ScreenBar label={sky ? 'Sky Archive' : 'Scene notes'} back={back}>
          <span className="hud-count">
            {earned.length} / {total} correct
          </span>
        </ScreenBar>
        <div className="paper quiz-inner">
          {done ? (
            <div className="win-block">
              <div className="seal-mark">
                <Sparkle fill="currentColor" />
              </div>
              <small className="kicker">Checkpoint passed</small>
              <h1>{sky ? 'The Fall awaits' : chapterName(lane)}</h1>
              <p>
                {first} of {total} correct on the first try.
                {first !== earned.length ? ' You recovered ' + (earned.length - first) + ' on a retry.' : ''}
              </p>
              <p>
                {g.echoes.length
                  ? lane === 'e'
                    ? 'Your remaining missed answers are in the notebook.'
                    : 'Missed questions will return as echoes in the next checkpoint.'
                  : sky
                    ? 'The five seals are yours. Step through the clouds into the play.'
                    : 'Take one word from the scene and test your own reading.'}
              </p>
              <Action onClick={next}>{sky ? 'Begin the Fall' : 'Try close reading'}</Action>
            </div>
          ) : (
            <>
              <div className="quiz-title">
                <span className="kicker">
                  {echo ? 'Echo · ' + chapterName(id[0]) : chapterName(lane) + ' · Checkpoint'}
                </span>
                <span className="quiet">{echo ? 'Recall' : count + ' of ' + total}</span>
              </div>
              <div
                className="meter"
                role="img"
                aria-label={earned.length + ' correct. Pass with ' + target + ' of ' + total}
              >
                {quizIds(lane).map((item) => (
                  <i
                    className={
                      earned.includes(item) ? 'got' : item === id ? 'here' : g.attempts[item] ? 'miss' : ''
                    }
                    key={item}
                  />
                ))}
              </div>
              <h1 key={id} className="quiz-prompt">
                {insertQuotes(q.prompt)}
              </h1>
              <p className="quiet">
                {echo
                  ? 'Another chance to recall this. Your original score stays the same.'
                  : ordering
                    ? 'Tap the events in order. Tap again to remove an event.'
                    : 'Choose one answer. You need ' + target + ' of ' + total + ' to pass.'}
              </p>
              <AnswerPanel id={id} selection={selection} submitted={submitted} select={select} />
              <div className="actions">
                {ordering && !submitted && (
                  <button
                    className="subtle-btn"
                    disabled={!selection.length}
                    onClick={() => update(patchRun(g, run, { selection: [] }))}
                  >
                    <RotateCcw size={15} />
                    Reset
                  </button>
                )}
                {submitted ? (
                  <Action onClick={() => update(advanceRun(g, run))}>
                    {cursor + 1 === queue.length && earned.length < target ? (
                      <>
                        <Undo2 size={16} />
                        Retry misses
                      </>
                    ) : (
                      'Continue'
                    )}
                  </Action>
                ) : (
                  <Action
                    disabled={selection.length !== asArray(q.answer).length}
                    onClick={() => update(submitRun(g, run))}
                  >
                    Check answer
                  </Action>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

type AnswerProps = { id: string; selection: number[]; submitted: boolean; select: (n: number) => void }
function AnswerPanel({ id, selection, submitted, select }: AnswerProps) {
  const q = questions[id]
  const ordering = Array.isArray(q.answer)
  const right = correct(selection, q.answer)
  return (
    <>
      <div className="stack options">
        {q.options.map((text, i) => {
          const chosen = selection.includes(i)
          const isAnswer = asArray(q.answer).includes(i)
          const orderRight = asArray(q.answer).indexOf(i) === selection.indexOf(i)
          return (
            <Option
              key={q.id + i}
              num={ordering ? (chosen ? selection.indexOf(i) + 1 : '·') : String.fromCharCode(65 + i)}
              active={chosen && !submitted}
              disabled={submitted}
              className={
                submitted ? ((ordering ? orderRight : isAnswer) ? 'right' : chosen ? 'wrong' : '') : ''
              }
              onClick={() => select(i)}
            >
              {insertQuotes(text)}
              {submitted && ((!ordering && isAnswer) || chosen) && (
                <span className="answer-flag">
                  {(ordering ? orderRight : isAnswer) ? 'Correct' : ordering ? 'Out of order' : 'Your answer'}
                </span>
              )}
            </Option>
          )
        })}
      </div>
      {submitted && (
        <div role="status" className={'feedback ' + (right ? 'right' : 'wrong')}>
          {right ? <CheckCircle2 size={20} /> : <CircleAlert size={20} />}
          <div>
            <strong>{right ? 'That’s right.' : 'Look again.'}</strong> {q.explanation}
            {!right && (
              <p>
                <b>{ordering ? 'Order' : 'Answer'}</b> · {responseText(q, asArray(q.answer))}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )
}

// A final practice round can repair a remaining echo. It never changes a first-try score.
export function RetryMistakes() {
  const { g, update, open } = useGame()
  const [deck, setDeck] = useState(() => {
    const all = errors(g)
    const missed = all.filter((id) => !correct(g.attempts[id].at(-1)!, questions[id].answer))
    return missed.length ? missed : all
  })
  const [selection, choose] = useState<number[]>([])
  const [submitted, submit] = useState(false)
  const ref = useRef<HTMLElement>(null)
  const id = deck[0]
  useEffect(() => {
    const scroller = ref.current?.closest('.modal-body')
    if (scroller) scroller.scrollTop = 0
    ref.current?.focus({ preventScroll: true })
  }, [id, deck])
  if (!id)
    return (
      <div className="win-block">
        <div className="seal-mark">
          <CheckCircle2 />
        </div>
        <h3>All caught up</h3>
        <p>You recalled every answer in this round. Your first-try score stays the same.</p>
        <button className="action" onClick={() => open('mistakes')}>
          Back to mistakes
        </button>
      </div>
    )
  const q = questions[id]
  const ordering = Array.isArray(q.answer)
  const right = correct(selection, q.answer)
  function check() {
    if (submitted) return
    submit(true)
    if (right && !correct(g.attempts[id].at(-1)!, q.answer)) {
      update((s) => ({
        attempts: { ...s.attempts, [id]: [...s.attempts[id], selection] },
        echoes: s.echoes.filter((x) => x !== id),
      }))
    }
  }
  function next() {
    setDeck(right ? deck.slice(1) : [...deck.slice(1), id])
    submit(false)
    choose([])
  }
  return (
    <section className="retry-quiz" ref={ref} tabIndex={-1}>
      <div className="quiz-title">
        <small className="kicker">{chapterName(id[0])}</small>
        <small>{deck.length} left</small>
      </div>
      <h3 className="quiz-prompt" aria-live="polite">
        {insertQuotes(q.prompt)}
      </h3>
      <p className="quiet">
        {ordering ? 'Tap the events in order. Tap again to remove an event.' : 'Choose one answer.'} Your
        first-try score will stay the same.
      </p>
      <AnswerPanel
        id={id}
        selection={selection}
        submitted={submitted}
        select={(i) => choose(ordering ? toggle(selection, i) : [i])}
      />
      <div className="actions">
        <button className="subtle-btn" onClick={() => open('mistakes')}>
          End practice
        </button>
        {submitted ? (
          <Action onClick={next}>
            {right
              ? deck.length === 1
                ? 'Finish'
                : 'Continue'
              : deck.length === 1
                ? 'Try again'
                : 'Return to this later'}
          </Action>
        ) : (
          <Action disabled={selection.length !== asArray(q.answer).length} onClick={check}>
            Check answer
          </Action>
        )}
      </div>
    </section>
  )
}
