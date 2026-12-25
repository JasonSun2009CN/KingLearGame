import { useState } from 'react'
import { BookOpen, Check, ChevronRight, Eye, Feather, FileText, Search, Sparkle, Undo2 } from 'lucide-react'
import { quotes, scenes, archives, cardById, label, quotation, type Card } from '../content'
import { add, canRead, useGame } from '../game'
import { Action, ArtPanel, Quote, ScreenBar } from './Shared'
import { CardIcon } from './Court'

export function ContextNote({ i }: { i: number }) {
  const scene = scenes[i]
  return (
    <div className="note-footer">
      <div>
        <small className="kicker">Themes</small>
        <p>{scene.themes.join(' · ')}</p>
      </div>
      <div>
        <small className="kicker">Methods</small>
        <p>{scene.methods.join(' · ')}</p>
      </div>
      <div>
        <small className="kicker">Context in action</small>
        <p>{scene.context}</p>
      </div>
    </div>
  )
}

function NoteEntry({ card, openGap }: { card: Card; openGap: (id: string) => void }) {
  const { g } = useGame()
  const [id, type, title, , reading] = card
  const owned = g.cards.includes(id)
  return owned ? (
    <article className="noted">
      <div className="kind">
        <CardIcon type={type} size={16} />
        {type}
      </div>
      <Quote id={id} />
      <p>{reading}</p>
    </article>
  ) : (
    <button className="missing" onClick={() => openGap(id)}>
      <Search size={19} />
      <span>
        <strong>{type} card missing</strong>
        <small>Find “{title}”</small>
      </span>
      <ChevronRight size={19} />
    </button>
  )
}
export function NotesPage({ i, inline = false }: { i: number; inline?: boolean }) {
  const { g, update, chapter } = useGame()
  const [gap, setGap] = useState('')
  const scene = scenes[i]
  const entry = g.story[i]
  if (gap && inline) {
    const [id, type, title, person, reading] = cardById[gap]
    return (
      <article className="book-recover">
        <button className="subtle-btn" onClick={() => setGap('')}>
          <Undo2 size={16} />
          Return to notes
        </button>
        <div className="kind">
          <CardIcon type={type} />
          {type} · {title}
        </div>
        <h3>{person} in the scene</h3>
        <p>{scene.people[person]}</p>
        <Quote id={id} />
        <p>{reading}</p>
        <div className="actions">
          <button
            className="action"
            onClick={() => {
              update((s) => ({ cards: add(s.cards, id) }))
              setGap('')
            }}
          >
            <BookOpen size={16} />
            Collect card
          </button>
        </div>
      </article>
    )
  }
  return (
    <article className="notes-page">
      <p className="plot-summary">{scene.summary}</p>
      <div className="notes-grid">
        {scene.cards.map((card) => (
          <NoteEntry
            card={card}
            key={card[0]}
            openGap={(id) => (inline ? setGap(id) : chapter({ phase: 'explore' }))}
          />
        ))}
      </div>
      <ContextNote i={i} />
      {entry.writing && (
        <div className="reflection">
          <div className="kind">
            <Feather size={16} />
            My reading
          </div>
          <p>{entry.writing}</p>
        </div>
      )}
      {inline && entry.reviewed && (
        <details>
          <summary>Close reading model</summary>
          <p>{scene.transfer.model}</p>
        </details>
      )}
    </article>
  )
}

export function Notes() {
  const { g, chapter, open } = useGame()
  const i = g.index,
    scene = scenes[i]
  const count = scene.cards.filter((c) => g.cards.includes(c[0])).length
  return (
    <main className="scroll-pane">
      <section className="notes-sheet arrive">
        <ScreenBar label="Explore" back={() => chapter({ phase: 'explore' })}>
          <button className="ghost" onClick={() => open('notebook', i)}>
            <BookOpen size={16} />
            All notes
          </button>
        </ScreenBar>
        <div className="paper">
          <div className="note-heading">
            <div>
              <small className="kicker">The Witness’s Notebook · 1.1</small>
              <h1>{scene.title}</h1>
            </div>
            <span>
              {count} / {scene.cards.length} cards
            </span>
          </div>
          <NotesPage i={i} />
          <div className="actions">
            <button className="plain-btn" onClick={() => chapter({ phase: 'explore' })}>
              <Search size={17} />
              Explore again
            </button>
            <Action onClick={() => chapter({ phase: 'quiz' })}>
              {g.quizzes[scene.id]?.done ? 'Review checkpoint' : 'Start checkpoint'}
            </Action>
          </div>
        </div>
      </section>
    </main>
  )
}

export function Notebook({ tab }: { tab: number }) {
  const { g, open } = useGame()
  const [i, select] = useState(tab >= 0 && canRead(g, tab) ? tab : -1)
  const earned = g.seals.length
  return (
    <>
      <button className="index-link" onClick={() => open('quotes', i)}>
        <Search size={18} />
        Find a quotation
        <ChevronRight size={16} />
      </button>
      <div className="book-tabs" aria-label="Notebook sections">
        <button aria-pressed={i === -1} onClick={() => select(-1)}>
          Prologue
        </button>
        {scenes.map((s, j) => (
          <button key={s.id} aria-pressed={i === j} onClick={() => select(j)} disabled={!canRead(g, j)}>
            {s.title}
          </button>
        ))}
      </div>
      {i === -1 ? (
        <div className="archive-notes">
          <div className="note-heading">
            <h3>The Sky Archive</h3>
            <span>{earned} / 5 seals</span>
          </div>
          {!earned && (
            <p>
              Your first page is blank. Open Shakespeare’s card in the Sky Archive and complete the timeline
              to add your first notes.
            </p>
          )}
          {archives.map(
            (a, j) =>
              g.seals.includes(j) && (
                <article key={j}>
                  <div className="book-art">
                    <ArtPanel index={j} />
                  </div>
                  <div>
                    <h3>{a.title}</h3>
                    <p>{a.intro}</p>
                    {a.type === 'books' &&
                      a.views?.map((v, n) => (
                        <p key={n}>
                          <b>
                            {n === 0 ? '1608' : '1623'} · {v.label}
                          </b>{' '}
                          {v.text}
                        </p>
                      ))}
                    {a.type === 'match' && (
                      <p>{a.items?.map((word, n) => word + ' = ' + a.matches![n]).join(' · ')}</p>
                    )}
                    <p>
                      <b>In the play</b> · {a.link}
                    </p>
                  </div>
                </article>
              ),
          )}
        </div>
      ) : (
        <NotesPage i={i} key={i} inline />
      )}
      <div className="notebook-actions">
        <button className="plain-btn" onClick={() => open('sources')}>
          <FileText size={17} />
          Sources
        </button>
        <button className="plain-btn" onClick={() => open('mistakes')}>
          <Undo2 size={17} />
          Mistakes
        </button>
        {g.cards.length > 0 && (
          <button className="plain-btn" onClick={() => open('recall')}>
            <Sparkle size={17} />
            Quote practice
          </button>
        )}
        <button className="action" onClick={() => window.print()} disabled={!earned}>
          Print notes
        </button>
      </div>
    </>
  )
}
export function Recall() {
  const { g, open } = useGame()
  const [deck, reorder] = useState(() => [...g.cards])
  const [known, count] = useState(0)
  const [revealed, see] = useState(false)
  const id = deck[0]
  function attempt(got: boolean) {
    if (got) {
      count(known + 1)
      reorder(deck.slice(1))
    } else reorder([...deck.slice(1), id])
    see(false)
  }
  return (
    <div className="practice">
      <button className="subtle-btn" onClick={() => open('notebook')}>
        <BookOpen size={16} />
        Notebook
      </button>
      {id ? (
        <>
          <div className="note-heading">
            <h3>Who says it, and why?</h3>
            <span>
              {known} / {g.cards.length} recalled
            </span>
          </div>
          <blockquote>{quotation(id)}</blockquote>
          {!revealed ? (
            <div className="actions">
              <button className="action" onClick={() => see(true)}>
                <Eye size={18} />
                Reveal answer
              </button>
            </div>
          ) : (
            <>
              <h3>
                {label(quotes[id][0])} · 1.1 · PDF p. {quotes[id][1]}
              </h3>
              <p>{cardById[id][4]}</p>
              <div className="actions">
                <button className="plain-btn" onClick={() => attempt(false)}>
                  <Undo2 size={16} />
                  Again
                </button>
                <button className="action" onClick={() => attempt(true)}>
                  <Check size={16} />I knew it
                </button>
              </div>
            </>
          )}
        </>
      ) : (
        <div className="win-block">
          <div className="seal-mark">
            <Check />
          </div>
          <h2>All {known} recalled</h2>
          <p>Try bringing one of these lines into your next paragraph.</p>
          <button className="action" onClick={() => open('notebook')}>
            Back to notebook
          </button>
        </div>
      )}
    </div>
  )
}
