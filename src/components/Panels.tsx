import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Eye,
  Feather,
  FileText,
  Flag,
  LockKeyhole,
  Map,
  RotateCcw,
  Shield,
  Sparkle,
  Volume2,
} from 'lucide-react'
import {
  asArray,
  chapterName,
  correct,
  insertQuotes,
  numerals,
  questions,
  responseText,
  scenes,
  sources,
} from '../content'
import { canEnter, canRead, complete, errors, fresh, patchChapter, useGame, type Panel } from '../game'
import { Dialog } from './Shared'
import { ProgressFiles } from './ProgressFiles'
import { QuoteIndex } from './QuoteIndex'
import { RetryMistakes } from './Quiz'
import { Notebook, Recall } from './Notes'

function Journey() {
  const { g, go, update, open } = useGame()
  const ready = g.story.every((s) => s.done)
  function jump(i: number) {
    if (!canEnter(g, i)) return
    if (g.story[i].done) update((s) => ({ story: patchChapter(s, { phase: 'intro', beat: 0 }, i) }))
    go('court', i)
  }
  return (
    <div className="journey">
      <button className="route-link" onClick={() => go('sky')}>
        <Sparkle />
        <span>
          <strong>The Sky Archive</strong>
          <small>Prologue · {g.seals.length} of 5 seals</small>
        </span>
        {g.courtOpen ? <BadgeCheck /> : <ChevronRight />}
      </button>
      {g.quizzes.p?.done && !g.courtOpen && (
        <button className="route-link" onClick={() => go('fall')}>
          <Feather />
          <span>
            <strong>The Fall</strong>
            <small>Enter Lear’s court</small>
          </span>
          <ChevronRight />
        </button>
      )}
      <span className="kicker">Act 1 · Scene 1</span>
      {scenes.map((s, i) => {
        const done = g.story[i].done,
          locked = !canEnter(g, i)
        return (
          <button className="route-link" key={s.id} disabled={locked} onClick={() => jump(i)}>
            <span className="route-no">{numerals[i]}</span>
            <span>
              <strong>{s.title}</strong>
              <small>
                {locked
                  ? i
                    ? 'Complete ' + scenes[i - 1].title
                    : 'Pass the archive check'
                  : (done ? 'Replay' : g.story[i].phase === 'intro' ? 'Enter' : 'Resume') +
                    ' · ' +
                    s.cards.filter((c) => g.cards.includes(c[0])).length +
                    ' / 4 cards'}
              </small>
            </span>
            {locked ? <LockKeyhole /> : done ? <BadgeCheck /> : <ChevronRight />}
          </button>
        )
      })}
      <button className="route-link" disabled={!ready} onClick={() => go('boss')}>
        <Shield />
        <span>
          <strong>Lear’s Wrath</strong>
          <small>{ready ? g.chains.length + ' / 3 shields broken' : 'Finish the five scenes'}</small>
        </span>
        {!ready ? <LockKeyhole /> : complete(g) ? <BadgeCheck /> : <ChevronRight />}
      </button>
      {complete(g) && (
        <button className="route-link" onClick={() => go('results')}>
          <Flag />
          <span>
            <strong>Your verdict</strong>
            <small>Results and writing task</small>
          </span>
          <ChevronRight />
        </button>
      )}
      <button className="subtle-btn" onClick={() => open('help')}>
        <Compass size={17} />
        How to play
      </button>
    </div>
  )
}
function Help() {
  const { open } = useGame()
  return (
    <div className="howto">
      <p>
        You’re a visitor from the future. Nobody in Lear’s court can see you. Follow the opening scene and
        decide who is responsible when a family quarrel puts a kingdom at risk.
      </p>
      {[
        [
          Sparkle,
          'Open the Sky Archive',
          'Start with Shakespeare. Complete all five cards in order and answer four out of five questions to enter the play.',
        ],
        [
          Eye,
          'Watch and explore',
          'Use Next or the left and right arrow keys. Auto advances the lines. Inspect a character to pause. Plain English adds a reading beneath each quotation.',
        ],
        [
          Feather,
          'Step into the scene',
          'Your choices let you compare motives. The outcome always follows the play. Words in the dialogue box are extracts, while the commentary offers possible interpretations.',
        ],
        [
          BookOpen,
          'Collect your evidence',
          'Open cards after each scene and select Collect card. A gap in the notebook leads back to missing evidence. Pass two of three questions to proceed. Missed questions return as echoes.',
        ],
        [
          Shield,
          'Face Lear’s Wrath',
          'Choose a position. Connect points, quotations and readings to break three shields, including a counterargument. Print your notes or download your essay plan.',
        ],
      ].map(([I, title, description]) => {
        const Icon = I as typeof Eye
        return (
          <div className="instruction" key={title as string}>
            <Icon />
            <section>
              <h3>{title as string}</h3>
              <p>{description as string}</p>
            </section>
          </div>
        )
      })}
      <div className="actions">
        <button className="plain-btn" onClick={() => open('journey')}>
          <Map size={18} />
          Journey
        </button>
        <button className="action" onClick={() => open(null)}>
          Got it <Check size={18} />
        </button>
      </div>
    </div>
  )
}
function Preferences() {
  const { g, settings, open, saving, unreadable } = useGame()
  const prefs = g.prefs
  return (
    <div className="preferences">
      {(
        [
          ['sound', 'Sound', 'Music and ambience'],
          ['motion', 'Motion', 'Camera moves and floating lights'],
          ['large', 'Larger text', 'Increase reading and control text'],
          ['gloss', 'Plain English', 'Show a reading under each line'],
        ] as const
      ).map(([id, title, description]) => (
        <div key={id}>
          <button
            role="switch"
            className="switch"
            aria-label={title}
            aria-checked={prefs[id]}
            onClick={() => settings({ [id]: !prefs[id] })}
          >
            <span>
              <strong>{title}</strong>
              <small>{description}</small>
            </span>
            <span className="slider">
              <i />
            </span>
          </button>
          {id === 'sound' && prefs.sound && (
            <label className="volume">
              <Volume2 size={18} />
              <span>Volume</span>
              <input
                type="range"
                min={1}
                max={100}
                value={prefs.volume}
                onChange={(e) => settings({ volume: Number(e.target.value) })}
              />
              <output>{prefs.volume}%</output>
            </label>
          )}
        </div>
      ))}
      <p className="quiet">
        {saving
          ? 'Progress saves in this browser on this device. Private browsing or clearing site data can remove it.'
          : unreadable
            ? 'This browser has an unreadable save. To protect it, autosave is paused. To replace it, restore a backup or choose Restart.'
            : 'Your browser has blocked saving. Download a backup before leaving.'}
      </p>
      <ProgressFiles />
      <div className="settings-links">
        <button className="plain-btn" onClick={() => open('help')}>
          <Compass size={17} />
          How to play
        </button>
        <button className="plain-btn" onClick={() => open('sources')}>
          <FileText size={17} />
          Sources
        </button>
        <button className="subtle-btn danger" onClick={() => open('restart')}>
          <RotateCcw size={16} />
          Restart
        </button>
      </div>
    </div>
  )
}
function Restart() {
  const { open, replaceGame, g } = useGame()
  return (
    <div>
      <p>
        This will erase the seals, cards, answers and writing saved in this browser. Your sound and reading
        settings will stay the same.
      </p>
      <div className="actions">
        <button className="plain-btn" onClick={() => open('settings')}>
          Keep progress
        </button>
        <button
          className="action danger-fill"
          onClick={() => {
            replaceGame({ ...fresh(), prefs: g.prefs })
          }}
        >
          Erase and restart
        </button>
      </div>
    </div>
  )
}
function Sources() {
  return (
    <div className="sources">
      <h3>Play text</h3>
      <p>{sources.edition}</p>
      <p>
        The revision notes and some other editions use different wording. The game keeps the PDF’s version
        throughout, including the plural noun in Goneril’s first speech.
      </p>
      <h3>Study materials</h3>
      <p>These notes in the KingLear folder informed the readings and practice tasks.</p>
      <ul>
        {sources.revision.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <p>
        The interpretations are open to debate. The questions and the essay challenge are original practice,
        independent of exam boards.
      </p>
      <h3>Context and further reading</h3>
      <ul>
        {sources.history.map(([title, url]) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {title}
            </a>
          </li>
        ))}
      </ul>
      <p className="quiet">
        Artwork created with ImageGen. Instrumental music and ambience created with Sound. The maps and
        settings are illustrative. See the project credits for full details.
      </p>
    </div>
  )
}

export function Corrections() {
  const { g } = useGame()
  const ids = errors(g)
  return (
    <div className="corrections">
      {!ids.length ? (
        <p>
          {Object.keys(g.attempts).length
            ? 'No missed questions so far.'
            : 'Missed answers and their explanations will appear here after a checkpoint.'}
        </p>
      ) : (
        ids.map((id) => {
          const q = questions[id]
          const attempts = g.attempts[id]
          const first = attempts.find((a) => !correct(a, q.answer))!
          const fixed = correct(attempts[attempts.length - 1], q.answer)
          return (
            <article key={id}>
              <div className="kind">
                {chapterName(id[0])} · {fixed ? 'Recovered' : 'Review'}
              </div>
              <h3>{insertQuotes(q.prompt)}</h3>
              <p>
                <b>Your answer</b> · {responseText(q, first)}
              </p>
              <p>
                <b>Correct answer</b> · {responseText(q, asArray(q.answer))}
              </p>
              <p>{q.explanation}</p>
            </article>
          )
        })
      )}
    </div>
  )
}
export function Panels({ tab }: { tab: number }) {
  const { g, panel, open } = useGame()
  const titles: Partial<Record<Panel, string>> = {
    journey: 'Your journey',
    notebook: 'The Witness’s Notebook',
    settings: 'Settings',
    sources: 'Sources & credits',
    restart: 'Start over?',
    help: 'How to play',
    mistakes: 'Mistake review',
    recall: 'Quote practice',
    quotes: 'Quotation index',
    retry: 'Mistakes practice',
  }
  if (!panel || !titles[panel]) return null
  const defaultTab = g.route === 'court' && canRead(g, g.index) ? g.index : -1
  return (
    <Dialog
      title={titles[panel]!}
      key={panel}
      wide={panel === 'notebook' || panel === 'mistakes' || panel === 'quotes' || panel === 'retry'}
      onClose={() => open(null)}
      eyebrow={panel === 'notebook' ? g.cards.length + ' of 20 evidence cards' : undefined}
    >
      {panel === 'journey' && <Journey />}
      {panel === 'help' && <Help />}
      {panel === 'settings' && <Preferences />}
      {panel === 'restart' && <Restart />}
      {panel === 'notebook' && <Notebook tab={tab < 0 ? defaultTab : tab} />}
      {panel === 'sources' && <Sources />}
      {panel === 'mistakes' && (
        <>
          <div className="mistake-links">
            <button className="subtle-btn" onClick={() => open('notebook')}>
              <ArrowLeft size={16} />
              Notebook
            </button>
            {(g.quizzes.e?.done || g.story.every((s) => s.done)) && errors(g).length > 0 && (
              <button className="action" onClick={() => open('retry')}>
                <RotateCcw size={16} />
                {g.echoes.length ? 'Retry missed questions' : 'Practise again'}
              </button>
            )}
          </div>
          <Corrections />
        </>
      )}
      {panel === 'retry' && <RetryMistakes />}
      {panel === 'recall' && <Recall />}
      {panel === 'quotes' && <QuoteIndex />}
    </Dialog>
  )
}
