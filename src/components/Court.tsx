import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Feather,
  Languages,
  Layers,
  Map,
  Pause,
  Play,
  Quote as QuoteIcon,
  Repeat2,
  ScanEye,
  Sparkle,
  UserRound,
} from 'lucide-react'
import { cardById, label, numerals, quotes, scenes, type Card } from '../content'
import { add, patchChapter, toggle, useGame } from '../game'
import { Stage } from '../art/Stage'
import { Action, Dialog, Flourish, FootLinks, Portrait, Quote, ScreenBar } from './Shared'
import { PuzzleView } from './Puzzles'
import { Quiz } from './Quiz'
import { Notes } from './Notes'

export function Fall() {
  const { update, go } = useGame()
  return (
    <main className="gateway">
      <div className="gateway-content">
        <Flourish>Five seals gathered</Flourish>
        <h1>The Fall</h1>
        <p>
          Leave the London of 1606 behind. You are an unseen witness in the Britain of legend. The courtiers
          cannot see you, but you can pause and study them.
        </p>
        <p>Gather their words. At the end you’ll decide how much of the coming disorder is Lear’s fault.</p>
        <div className="actions">
          <button className="ghost" onClick={() => go('sky')}>
            <ArrowLeft size={17} />
            Sky Archive
          </button>
          <Action onClick={() => update({ route: 'court', index: 0, courtOpen: true })}>
            Enter the palace
          </Action>
        </div>
      </div>
      <FootLinks />
    </main>
  )
}
function Entry() {
  const { g, chapter } = useGame()
  const scene = scenes[g.index]
  return (
    <main className="gateway">
      <section className="gateway-content entry arrive">
        <Flourish>Act 1 · Scene 1 · {numerals[g.index]}</Flourish>
        <h1>{scene.title}</h1>
        <p>{scene.intro}</p>
        <div className="focus-question">
          <Feather size={20} />
          {scene.focus}
        </div>
        <Action onClick={() => chapter({ phase: 'watch', beat: 0 })}>
          {g.story[g.index].done ? 'Replay scene' : 'Watch scene'}
        </Action>
      </section>
      <FootLinks />
    </main>
  )
}

const icons: Record<string, typeof QuoteIcon> = {
  Quotation: QuoteIcon,
  Character: UserRound,
  Theme: Layers,
  Language: Feather,
}
export function CardIcon({ type, size = 20 }: { type: string; size?: number }) {
  const Icon = icons[type] || Sparkle
  return <Icon size={size} />
}

export function EvidenceDetail({
  card,
  onClose,
  onCollect,
}: {
  card: Card
  onClose: () => void
  onCollect?: () => void
}) {
  const { g, update } = useGame()
  const [id, type, title, , reading] = card
  const owned = g.cards.includes(id)
  const [taken, setTaken] = useState(false)
  const remaining = scenes[g.index].cards.filter(([qid]) => !g.cards.includes(qid))
  function take() {
    update((s) => ({ cards: add(s.cards, id) }))
    setTaken(true)
    onCollect?.()
  }
  return (
    <Dialog title={title} eyebrow={type + ' card'} onClose={onClose}>
      <div className="evidence-reading">
        <Quote id={id} />
        <p>{reading}</p>
        <div className="actions">
          {owned ? (
            <>
              <span className="saved-tag">
                <BadgeCheck size={17} /> {taken ? 'Added to notebook' : 'In your notebook'}
              </span>
              <button className="action" onClick={onClose}>
                {remaining.length ? 'Keep exploring' : 'Done'}
                <Check size={17} />
              </button>
            </>
          ) : (
            <button className="action" onClick={take}>
              <BookOpen size={17} />
              Collect card
            </button>
          )}
        </div>
      </div>
    </Dialog>
  )
}

function Inspect({
  name,
  exploring,
  close,
  select,
}: {
  name: string
  exploring: boolean
  close: () => void
  select: (id: string) => void
}) {
  const { g } = useGame()
  const scene = scenes[g.index]
  const items = scene.cards.filter((c) => c[3] === name)
  return (
    <Dialog title={label(name)} eyebrow="A witness’s reading" onClose={close}>
      <div className="inner">
        <div className="cameo">
          <Portrait name={name} />
        </div>
        <p>{scene.people[name]}</p>
      </div>
      {exploring ? (
        <>
          <p className="prompt">Evidence nearby</p>
          <div className="stack">
            {items.map(([id, type, title]) => (
              <button key={id} className="option" onClick={() => select(id)}>
                <CardIcon type={type} />
                {title}
                {g.cards.includes(id) ? <Check size={18} /> : <ChevronRight size={18} />}
              </button>
            ))}
          </div>
        </>
      ) : (
        <div className="actions">
          <button className="action" onClick={close}>
            Back to the scene
          </button>
        </div>
      )}
    </Dialog>
  )
}
function CollectBar({ select }: { select: (id: string) => void }) {
  const { g, chapter } = useGame()
  const scene = scenes[g.index]
  const count = scene.cards.filter(([id]) => g.cards.includes(id)).length
  return (
    <section className="collect-bar ink arrive">
      <div className="collection-title">
        <div>
          <small className="kicker">
            Explore · {count} / {scene.cards.length} collected
          </small>
          <h2>{count === scene.cards.length ? 'Your evidence is complete' : 'Gather evidence'}</h2>
        </div>
        <p>Inspect a character or open a card below. Each one adds a quotation to your notebook.</p>
      </div>
      <div className="evidence-choices">
        {scene.cards.map(([id, type, title], i) => (
          <button
            className={'collect-token ' + (g.cards.includes(id) ? 'acquired' : '')}
            key={i}
            data-card={id}
            onClick={() => select(id)}
          >
            <div>{g.cards.includes(id) ? <BadgeCheck /> : <CardIcon type={type} />}</div>
            <span>
              <small>{g.cards.includes(id) ? 'Collected' : type}</small>
              <strong>{title}</strong>
            </span>
          </button>
        ))}
      </div>
      <div className="actions">
        <button className="ghost" onClick={() => chapter({ phase: 'watch', beat: 0 })}>
          <Repeat2 size={17} />
          Replay
        </button>
        <Action disabled={count === 0} onClick={() => chapter({ phase: 'notes' })}>
          {count === 0 ? 'Collect a card first' : 'Open scene notes'}
        </Action>
      </div>
    </section>
  )
}
function ScenePlayer() {
  const { g, chapter, open, settings, panel } = useGame()
  const scene = scenes[g.index]
  const progress = g.story[g.index]
  const exploring = progress.phase === 'explore'
  const beat = progress.beat
  const [id, gloss, aside] = scene.lines[beat]
  const [inspect, setInspect] = useState('')
  const [card, setCard] = useState('')
  const [playing, auto] = useState(false)
  const [who, page, text] = quotes[id] || []
  const last = beat === scene.lines.length - 1
  const puzzle = id === '!'
  const cast = exploring
    ? Array.from(new Set(scene.cards.map((c) => c[3])))
    : scene.change && beat >= scene.change.at
      ? scene.change.cast
      : scene.cast
  const ref = useRef<HTMLDivElement>(null)
  function next() {
    if (last) {
      auto(false)
      chapter({ phase: 'explore' })
    } else {
      if (scene.lines[beat + 1][0] === '!') auto(false)
      chapter({ beat: beat + 1 })
    }
  }
  function previous() {
    auto(false)
    if (beat === 0) chapter({ phase: 'intro' })
    else chapter({ beat: beat - 1 })
  }
  useEffect(() => {
    if (panel || inspect) auto(false)
  }, [panel, inspect])
  useEffect(() => {
    if (!playing || exploring || puzzle || panel || inspect || document.hidden) return
    const ms = Math.max(5300, (text.length + (g.prefs.gloss ? gloss.length : 0)) * 70)
    const timer = setTimeout(next, ms)
    const stop = () => {
      if (document.hidden) auto(false)
    }
    document.addEventListener('visibilitychange', stop)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', stop)
    }
  }, [playing, beat, exploring, panel, inspect, g.prefs.gloss])
  useEffect(() => {
    if (panel || puzzle || exploring || inspect || card) return
    function keys(e: KeyboardEvent) {
      if (e.altKey || e.metaKey || e.ctrlKey || e.repeat) return
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        next()
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        previous()
      }
    }
    document.addEventListener('keydown', keys)
    return () => document.removeEventListener('keydown', keys)
  })
  useEffect(() => {
    if (puzzle) window.scrollTo(0, 0)
  }, [puzzle])
  if (puzzle && !exploring) return <PuzzleView back={previous} next={next} />
  return (
    <main className={'court-play ' + (exploring ? 'is-exploring' : '')}>
      <div className="stage-header">
        <button className="ghost" aria-label="Journey" onClick={() => open('journey')}>
          <Map size={18} />
          <span>Journey</span>
        </button>
        <div>
          <small>Act 1 · Scene 1 · {numerals[g.index]}</small>
          <h1>{scene.title}</h1>
        </div>
        <button className="ghost" aria-label="Guide" onClick={() => open('help')}>
          <Compass size={18} />
          <span>Guide</span>
        </button>
      </div>
      <Stage
        names={cast}
        speaker={exploring ? '' : who}
        focus={inspect || cardById[card]?.[3]}
        inspect={(name) => {
          auto(false)
          setInspect(name)
        }}
      />
      {exploring ? (
        <CollectBar select={setCard} />
      ) : (
        <div className="dialogue ink" ref={ref}>
          <div className="dialogue-head">
            <div className="speaker">
              <h2>{label(who)}</h2>
              {aside && <span>{aside}</span>}
            </div>
            <span className="play-cite">1.1 · PDF p. {page}</span>
          </div>
          <div className="reading" aria-live={playing ? 'off' : 'polite'} key={beat}>
            <blockquote>“{text}”</blockquote>
            {g.prefs.gloss && (
              <p className="gloss">
                <span>Plain English</span> {gloss}
              </p>
            )}
          </div>
          <div className="transport">
            <div className="line-tools">
              <button title="Previous line" aria-label="Previous line" onClick={previous}>
                <ChevronLeft />
              </button>
              <span className="count">
                {beat + 1} / {scene.lines.length}
              </span>
              <button
                aria-pressed={playing}
                aria-label={playing ? 'Pause' : 'Auto-play'}
                title={playing ? 'Pause' : 'Auto-play'}
                onClick={() => auto(!playing)}
              >
                {playing ? <Pause size={17} /> : <Play size={17} />}
                <span>{playing ? 'Pause' : 'Auto'}</span>
              </button>
              <button
                aria-pressed={g.prefs.gloss}
                aria-label="Plain English"
                title="Plain English"
                onClick={() => settings({ gloss: !g.prefs.gloss })}
              >
                <Languages size={19} />
                <span>Plain English</span>
              </button>
              <button
                aria-label={'Inspect current speaker, ' + who}
                title={'Read about ' + who}
                onClick={() => setInspect(who)}
              >
                <ScanEye size={19} />
                <span>Inspect</span>
              </button>
            </div>
            <Action onClick={next}>
              {last ? 'Explore' : scene.lines[beat + 1][0] === '!' ? 'Step in' : 'Next'}
            </Action>
          </div>
        </div>
      )}
      {inspect && (
        <Inspect
          name={inspect}
          exploring={exploring}
          close={() => setInspect('')}
          select={(id) => {
            setInspect('')
            setCard(id)
          }}
        />
      )}
      {card && <EvidenceDetail card={cardById[card]} onClose={() => setCard('')} />}
    </main>
  )
}

function Transfer() {
  const { g, chapter, update } = useGame()
  const scene = scenes[g.index],
    state = g.story[g.index]
  const { prompt, model, criteria } = scene.transfer
  const last = g.index === scenes.length - 1
  const finish = () => {
    update((s) => ({
      story: patchChapter(s, { done: true }),
      route: last ? 'boss' : 'court',
      index: last ? g.index : g.index + 1,
    }))
  }
  return (
    <main className="scroll-pane">
      <section className="quiz-sheet transfer arrive">
        <ScreenBar label="Scene notes" back={() => chapter({ phase: 'notes' })}>
          <span className="hud-count">Practice · unscored</span>
        </ScreenBar>
        <div className="paper">
          <span className="kicker">Close reading · {scene.title}</span>
          <h1>{prompt}</h1>
          <label htmlFor="writing">Write one or two sentences, or rehearse them aloud.</label>
          <textarea
            id="writing"
            rows={4}
            value={state.writing}
            onChange={(e) => chapter({ writing: e.target.value })}
            placeholder="My reading…"
            maxLength={1800}
          />
          {state.reviewed ? (
            <div className="reveal">
              <h3>One possible reading</h3>
              <p>{model}</p>
              <p className="prompt">What did you include?</p>
              <div className="self-check">
                {criteria.map((criterion, i) => (
                  <label key={i}>
                    <input
                      type="checkbox"
                      checked={state.ratings.includes(i)}
                      onChange={() => chapter({ ratings: toggle(state.ratings, i) })}
                    />
                    {criterion}
                  </label>
                ))}
              </div>
              <div className="actions">
                <Action onClick={finish}>
                  {last ? 'Face Lear’s Wrath' : 'Next · ' + scenes[g.index + 1].title}
                </Action>
              </div>
            </div>
          ) : (
            <div className="actions">
              <Action onClick={() => chapter({ reviewed: true })}>Compare with a model</Action>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
export function Court() {
  const { g } = useGame()
  const phase = g.story[g.index].phase
  switch (phase) {
    case 'intro':
      return <Entry />
    case 'watch':
    case 'explore':
      return <ScenePlayer />
    case 'notes':
      return <Notes />
    case 'quiz':
      return <Quiz lane={scenes[g.index].id} />
    case 'write':
      return <Transfer />
  }
}
