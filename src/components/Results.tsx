import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  Download,
  Feather,
  NotebookPen,
  Printer,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react'
import {
  allCards,
  archives,
  asArray,
  boss,
  chapterName,
  correct,
  insertQuotes,
  label,
  numerals,
  questions,
  quotation,
  quotes,
  responseText,
  scenes,
  totalQuestions,
} from '../content'
import { blankChain, canRead, complete, errors, firstRight, useGame, type State } from '../game'
import { downloadText } from '../progress'
import { ChainSummary } from './Boss'
import { Dialog, Flourish } from './Shared'

const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
function argumentText(g: State) {
  const position = boss.positions[g.position]
  const rows = [
    'KING LEAR QUEST',
    'William Shakespeare · Act 1 Scene 1',
    'Original practice question',
    boss.prompt,
    '',
    'POSITION · ' + position.label,
    position.thesis,
    '',
  ]
  g.chains.forEach(({ point, quote, analysis }, i) => {
    const [speaker, page] = quotes[quote]
    rows.push(
      i + 1 + '. ' + position.roles[i].toUpperCase(),
      'Point · ' + boss.points.find((p) => p.id === point)!.text,
      'Quotation · ' + quotation(quote) + ' — ' + label(speaker) + ', 1.1, PDF p. ' + page,
      'Analysis · ' + boss.readings[analysis],
      '',
    )
  })
  rows.push(
    'WRITING TASK',
    boss.task,
    boss.conclusion,
    '',
    'Play text · William Shakespeare, King Lear. NoSweatShakespeare, King-Lear-PDF.pdf, Act I Scene I.',
    'Outline assembled from practice choices in King Lear Quest. Develop the argument in your own words.',
  )
  if (g.essay.trim()) rows.push('', 'MY RESPONSE', '', g.essay.trim())
  return rows.join('\n')
}
function download(g: State) {
  downloadText('King Lear - Act 1 Scene 1 - ' + boss.positions[g.position].label + '.txt', argumentText(g))
}
export function Results() {
  const { g, open, update } = useGame()
  const [confirm, ask] = useState(false)
  const position = boss.positions[g.position]
  const misses = errors(g)
  const recovered = misses.filter((id) => correct(g.attempts[id].at(-1)!, questions[id].answer)).length
  const first = firstRight(g)
  return (
    <main className="results">
      <div className="results-top">
        <Flourish>Act 1 · Scene 1 complete</Flourish>
        <h1>Your verdict</h1>
        <p>
          {position.label} · {g.chains.length} shields broken
        </p>
      </div>
      <div className="report paper">
        <div className="stats">
          <div>
            <strong>
              {first} / {totalQuestions}
            </strong>
            <small>First try</small>
          </div>
          <div>
            <strong>{recovered}</strong>
            <small>Recovered</small>
          </div>
          <div>
            <strong>
              {first + recovered} / {totalQuestions}
            </strong>
            <small>Mastered</small>
          </div>
          <div>
            <strong>
              {g.cards.length} / {allCards.length}
            </strong>
            <small>Cards</small>
          </div>
        </div>
        <div className="report-actions">
          <button className="action" onClick={() => download(g)}>
            <Download size={17} />
            {g.essay.trim() ? 'Download plan & draft' : 'Download outline'}
          </button>
          <button className="plain-btn" onClick={() => window.print()}>
            <Printer size={18} />
            Print notes
          </button>
          <button className="plain-btn" onClick={() => open('mistakes')}>
            <NotebookPen size={17} />
            Mistakes ({misses.length})
          </button>
          <button className="plain-btn" onClick={() => open('recall')}>
            <BookOpen size={17} />
            Quote practice
          </button>
        </div>
        <section className="outline">
          <span className="kicker">Your outline · original practice</span>
          <h2>{boss.prompt}</h2>
          <p className="thesis">{position.thesis}</p>
          {g.chains.map((c, i) => (
            <ChainSummary chain={c} key={i} index={i} />
          ))}
        </section>
        <div className="writing-task">
          <h2>
            <Feather size={25} />
            Write it up
          </h2>
          <p>
            {boss.task} {boss.conclusion}
          </p>
          <p>Use your own words and share your finished answer with your teacher for marking.</p>
          <label htmlFor="essay">My response · optional</label>
          <textarea
            value={g.essay}
            id="essay"
            rows={7}
            maxLength={32000}
            onChange={(e) => update({ essay: e.target.value })}
            placeholder="Develop your argument here, or use the outline in your own document."
          />
          <div className="draft-foot">
            <small>{countWords(g.essay)} words</small>
            <button className="action" onClick={() => download(g)}>
              <Download size={17} />
              {g.essay.trim() ? 'Download plan & draft' : 'Download outline'}
            </button>
          </div>
        </div>
        <div className="actions">
          <button className="subtle-btn" onClick={() => ask(true)}>
            <RotateCcw size={16} />
            Try another argument
          </button>
          <button className="plain-btn" onClick={() => open('journey')}>
            Revisit the play <ArrowRight size={16} />
          </button>
        </div>
      </div>
      {confirm && (
        <Dialog title="Build another argument?" onClose={() => ask(false)}>
          <p>
            Download your outline first if you want to keep it. This replaces the current argument. Your
            notes, checkpoint scores and written response will stay.
          </p>
          <div className="actions">
            <button className="plain-btn" onClick={() => ask(false)}>
              Keep outline
            </button>
            <button
              className="action"
              onClick={() => update({ route: 'boss', position: -1, chains: [], draft: blankChain() })}
            >
              <ShieldCheck size={18} />
              Restore shields
            </button>
          </div>
        </Dialog>
      )}
    </main>
  )
}
function PrintHeading({ section }: { section: string }) {
  return (
    <header>
      <span>King Lear Quest</span>
      <span>{section}</span>
    </header>
  )
}

export function PrintNotes() {
  const { g } = useGame()
  const missed = errors(g)
  return (
    <div className="print-pack" aria-hidden="true">
      {complete(g) && (
        <section className="print-section">
          <PrintHeading section="Original practice · Act 1 Scene 1" />
          <h1>My argument</h1>
          <h2>{boss.prompt}</h2>
          <h3>{boss.positions[g.position].label}</h3>
          <p>{boss.positions[g.position].thesis}</p>
          {g.chains.map((c, i) => (
            <ChainSummary key={i} chain={c} index={i} />
          ))}
          <h3>Writing task</h3>
          <p>
            {boss.task} {boss.conclusion}
          </p>
          <footer>Outline assembled from practice choices. Write your response in your own words.</footer>
        </section>
      )}
      {g.essay.trim() && (
        <section className="print-section">
          <PrintHeading section="My response · Act 1 Scene 1" />
          <h1>My response</h1>
          <h2>{boss.prompt}</h2>
          <p className="written">{g.essay}</p>
        </section>
      )}
      <section className="print-section">
        <PrintHeading section="The Witness’s Notebook · Prologue" />
        <h1>The Sky Archive</h1>
        <p>
          {g.seals.length} of 5 seals · {g.cards.length} of 20 cards · {firstRight(g)} of{' '}
          {Object.keys(g.attempts).length} questions correct on the first try
        </p>
        {archives.map(
          (a, i) =>
            g.seals.includes(i) && (
              <article key={i}>
                <h2>
                  {numerals[i]} · {a.title}
                </h2>
                <p>{a.intro}</p>
                {a.type === 'match' && (
                  <p>{a.items?.map((item, j) => item + ' = ' + a.matches![j]).join(' · ')}</p>
                )}
                {a.type === 'books' &&
                  a.views?.map((view, j) => (
                    <p key={j}>
                      {j === 0 ? '1608' : '1623'} · {view.text}
                    </p>
                  ))}
                <p>
                  <b>In the play</b> · {a.link}
                </p>
              </article>
            ),
        )}
        <footer>
          Text and page references follow William Shakespeare, King Lear, NoSweatShakespeare PDF, pp. 2–12.
          Extracts may begin or end within a line. Readings are interpretations.
        </footer>
      </section>
      {scenes.map(
        (scene, i) =>
          canRead(g, i) && (
            <section key={scene.id} className="print-section">
              <PrintHeading section={'Act 1 Scene 1 · ' + numerals[i]} />
              <h1>{scene.title}</h1>
              <p>{scene.summary}</p>
              {scene.cards.map(([id, type, title, , reading]) =>
                g.cards.includes(id) ? (
                  <article key={id}>
                    <h3>
                      {type} · {title}
                    </h3>
                    <blockquote>
                      {quotation(id)}{' '}
                      <small>
                        — {label(quotes[id][0])}, 1.1, PDF p. {quotes[id][1]}
                      </small>
                    </blockquote>
                    <p>{reading}</p>
                  </article>
                ) : (
                  <article key={id}>
                    <b>
                      {type} · {title}
                    </b>{' '}
                    · Card still to find
                  </article>
                ),
              )}
              <h3>Themes and methods</h3>
              <p>{[...scene.themes, ...scene.methods].join(' · ')}</p>
              <h3>Context in action</h3>
              <p>{scene.context}</p>
              <h3>Close reading</h3>
              <p>{scene.transfer.prompt}</p>
              {g.story[i].writing && (
                <p className="written">
                  <b>My response</b> · {g.story[i].writing}
                </p>
              )}
              {g.story[i].reviewed && (
                <p>
                  <b>Possible reading</b> · {scene.transfer.model}
                </p>
              )}
            </section>
          ),
      )}
      {missed.length > 0 && (
        <section className="print-section">
          <PrintHeading section="Checkpoints · Review" />
          <h1>Questions to revisit</h1>
          {missed.map((id) => {
            const q = questions[id],
              a = g.attempts[id]
            return (
              <article key={id}>
                <h3>
                  {chapterName(id[0])} · {correct(a.at(-1)!, q.answer) ? 'Recovered' : 'Review'}
                </h3>
                <p>{insertQuotes(q.prompt)}</p>
                <p>
                  <b>Answer</b> · {responseText(q, asArray(q.answer))}
                </p>
                <p>{q.explanation}</p>
              </article>
            )
          })}
        </section>
      )}
    </div>
  )
}
