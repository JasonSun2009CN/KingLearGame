import { useState } from 'react'
import { ArrowLeft, Check, Copy, Search } from 'lucide-react'
import { label, quotation, quotes, scenes } from '../content'
import extras from '../content/supplement.json'
import { useGame } from '../game'
import { Quote } from './Shared'

const readings = new Map<string, [number, string]>()
for (const [i, scene] of scenes.entries()) {
  for (const [id, reading] of scene.lines) {
    if (id !== '!') readings.set(id, [i, reading])
  }
}
for (const [id, [chapter, reading]] of Object.entries(extras)) {
  readings.set(id, [scenes.findIndex((scene) => scene.id === chapter), reading])
}
const speakers = [...new Set(Object.values(quotes).map((row) => row[0]))].sort()
const keys = Object.keys(quotes)
const normalise = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

export function QuoteIndex() {
  const { open } = useGame()
  const [phrase, query] = useState('')
  const [person, filter] = useState('')
  const [chapter, select] = useState('')
  const [copied, mark] = useState('')
  const [manual, manualCopy] = useState('')
  const match = normalise(phrase)
  const lines = keys.filter((id) => {
    const [name, , text] = quotes[id]
    const [i] = readings.get(id)!
    return (
      (!person || person === name) &&
      (!chapter || chapter === scenes[i].id) &&
      (!match || normalise(text).includes(match) || normalise(label(name)).includes(match))
    )
  })
  async function copy(id: string) {
    const [who, page] = quotes[id]
    const text =
      quotation(id) + ' — ' + label(who) + ', King Lear 1.1 (NoSweatShakespeare PDF, p. ' + page + ')'
    try {
      await navigator.clipboard.writeText(text)
      mark(id)
      manualCopy('')
    } catch {
      mark('')
      manualCopy(id)
    }
  }
  return (
    <section className="line-index">
      <div className="index-top">
        <button className="subtle-btn" onClick={() => open('notebook')}>
          <ArrowLeft size={16} />
          Notebook
        </button>
        <small className="quiet">Act 1 Scene 1 · NoSweatShakespeare PDF</small>
      </div>
      <div className="index-tools">
        <div className="index-controls">
          <label>
            <span className="sr">Find words in the play</span>
            <Search aria-hidden size={18} />
            <input
              type="search"
              placeholder="Find a word or phrase"
              value={phrase}
              onChange={(e) => query(e.target.value)}
            />
          </label>
          <select aria-label="Speaker" value={person} onChange={(e) => filter(e.target.value)}>
            <option value="">All speakers</option>
            {speakers.map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>
          <select aria-label="Scene section" value={chapter} onChange={(e) => select(e.target.value)}>
            <option value="">All sections</option>
            {scenes.map((s) => (
              <option value={s.id} key={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
        <div className="search-meta">
          <span className="quiet" aria-live="polite">
            {lines.length} of {keys.length} extracts
          </span>
          <button
            className="subtle-btn"
            disabled={!(phrase || person || chapter)}
            onClick={() => {
              filter('')
              query('')
              select('')
            }}
          >
            Clear filters
          </button>
        </div>
      </div>
      <div className="line-list">
        {!lines.length && <p>No extracts match. Try a shorter phrase or choose a different speaker.</p>}
        {lines.map((id) => {
          const [i, reading] = readings.get(id)!
          return (
            <article key={id} className="line-result">
              <small className="kind">{scenes[i].title}</small>
              <Quote id={id} />
              <div className="line-actions">
                <details>
                  <summary>{Object.hasOwn(extras, id) ? 'Reading' : 'Plain English'}</summary>
                  <p>{reading}</p>
                </details>
                <button
                  className="subtle-btn"
                  aria-label={'Copy quote from ' + label(quotes[id][0]) + ', page ' + quotes[id][1]}
                  onClick={() => copy(id)}
                >
                  {copied === id ? (
                    <>
                      <Check size={16} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      Copy
                    </>
                  )}
                </button>
              </div>
              {manual === id && (
                <p role="status" className="quiet">
                  Select the text above and use your browser’s Copy command.
                </p>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
