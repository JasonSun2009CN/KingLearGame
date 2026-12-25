import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronRight,
  CircleAlert,
  PenLine,
  ShieldCheck,
  Swords,
} from 'lucide-react'
import { boss, cardById, label, numerals, quotation, quotes, scenes } from '../content'
import { blankChain, complete, pointsFor, problem, useGame, type Chain, type State } from '../game'
import { Action, Dialog, Flourish, Option, Quote } from './Shared'

const pointFor = (id: string) => boss.points.find((point) => point.id === id)!

// Stable permutations prevent the correct link always appearing in the same slot.
function permute<T>(array: T[], key: string) {
  let n = Array.from(key).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 65521, 43)
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    n = (n * 197) % 65521
    const j = n % (i + 1)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
function quotePool(g: State, point: string) {
  const links = pointFor(point).links
  const bank = g.cards.filter((id) => !g.chains.some((c) => c.quote === id))
  const matches = bank.filter((id) => links.includes(id))
  const others = permute(
    bank.filter((id) => !links.includes(id)),
    point + 'decoys',
  )
  return permute([...matches, ...others.slice(0, Math.max(2, 4 - matches.length))], point + 'choices')
}
function readingPool(id: string, point: string) {
  const ids = Object.keys(boss.readings)
  const match = boss.readings[id] ? id : pointFor(point).links[0]
  return permute(
    [
      match,
      ...permute(
        ids.filter((key) => key !== match),
        point + id,
      ).slice(0, 2),
    ],
    id + point + 'read',
  )
}

function Shields() {
  const { g } = useGame()
  return (
    <div className="shields" role="img" aria-label={g.chains.length + ' of 3 shields broken'}>
      {[0, 1, 2].map((i) => (
        <svg
          viewBox="0 0 76 90"
          fill="none"
          key={i}
          aria-hidden="true"
          className={i < g.chains.length ? 'broken' : i === g.chains.length ? 'active' : ''}
        >
          <path
            className="plate"
            d="M38 5Q21 14 6 14L10 54Q13 71 38 85Q63 71 66 54L70 14Q55 14 38 5Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M38 11Q25 18 12 19L16 53Q19 67 38 78Q57 67 60 53L64 19Q51 18 38 11Z"
            stroke="currentColor"
            strokeWidth="1"
          />
          {i < g.chains.length ? (
            <>
              <path
                d="M34 8 44 23 35 36 48 52 36 69 39 81"
                className="split-line"
                stroke="#050e1d"
                strokeWidth="5"
              />
              <Check x={20} y={25} width={36} height={36} strokeWidth={2.5} />
            </>
          ) : (
            <text
              x={38}
              y={55}
              fontSize="27"
              fontFamily="Cinzel, Georgia"
              textAnchor="middle"
              fill="currentColor"
            >
              {numerals[i]}
            </text>
          )}
        </svg>
      ))}
    </div>
  )
}
export function ChainSummary({ chain, index }: { chain: Chain; index: number }) {
  const { g } = useGame()
  const stance = boss.positions[g.position]
  return (
    <article className="chain-summary">
      <div className="kind">
        {numerals[index]} · {stance.roles[index]}
      </div>
      <h3>{pointFor(chain.point).text}</h3>
      <Quote id={chain.quote} />
      <p>{boss.readings[chain.analysis]}</p>
    </article>
  )
}
function ChoosePosition() {
  const { update } = useGame()
  return (
    <>
      <small className="kicker">Original practice question</small>
      <h2>{boss.prompt}</h2>
      <p>{boss.brief}</p>
      <p className="prompt">Take a position</p>
      <div className="stance-list stack">
        {boss.positions.map(({ label, thesis }, i) => (
          <button className="option" key={label} onClick={() => update({ position: i })}>
            <span>
              <strong>{label}</strong>
              <small>{thesis}</small>
            </span>
            <ChevronRight size={20} />
          </button>
        ))}
      </div>
    </>
  )
}

function ChainEditor({ finish }: { finish: (c: Chain) => void }) {
  const { g, update, open } = useGame()
  const [error, setError] = useState('')
  const [changing, setChanging] = useState(false)
  const stance = boss.positions[g.position]
  const round = g.chains.length
  const { point, quote, analysis } = g.draft
  const steps = ['Point', 'Quotation', 'Analysis']
  const active = quote ? 2 : point ? 1 : 0
  const choices = pointsFor(g)
  const used = g.chains.map((c) => c.quote)
  const available = (id: string) => g.cards.includes(id) && !used.includes(id)
  function draft(c: Partial<Chain>) {
    setError('')
    update({ draft: { ...blankChain(), ...c } })
  }
  function strike() {
    const mistake = problem(g.draft)
    if (mistake) setError(mistake)
    else finish(g.draft)
  }
  function reset() {
    update({ position: -1, chains: [], draft: blankChain() })
    setChanging(false)
  }
  const selected = pointFor(point)
  return (
    <>
      <div className="boss-bar">
        <span className="kicker">
          Shield {round + 1} · {stance.roles[round]}
        </span>
        <button className="subtle-btn" onClick={() => (round ? setChanging(true) : reset())}>
          <PenLine size={15} />
          {stance.label}
        </button>
      </div>
      <h2 className="battle-prompt">{boss.prompt}</h2>
      <div className="chain-trail">
        {steps.map((step, i) => (
          <button
            key={i}
            className={i === active ? 'current-step' : i < active ? 'linked' : ''}
            disabled={i >= active}
            onClick={() => draft(i === 0 ? {} : { point })}
          >
            {i < active ? <Check size={16} /> : <span>{i + 1}</span>}
            {step}
          </button>
        ))}
      </div>
      {!point ? (
        <div>
          <p className="prompt">
            {round === 1
              ? 'Acknowledge the strongest objection.'
              : stance.sides[round] === 'lear'
                ? 'Build the case against Lear.'
                : stance.sides[round] === 'others'
                  ? 'Make the case for shared responsibility.'
                  : 'Which point best completes your judgement?'}
          </p>
          <div className="stack battle-options">
            {choices.map((p, i) => (
              <Option
                key={p.id}
                num={String.fromCharCode(65 + i)}
                data-point={p.id}
                onClick={() => draft({ point: p.id })}
              >
                {p.text}
                {!p.links.some(available) && <small className="seek">Find evidence in your notes</small>}
              </Option>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="selected-link">
            <p>
              <b>Point</b> · {selected.text}
            </p>
            {quote && (
              <p className="used-quote">
                {quotation(quote)}{' '}
                <small>
                  — {label(quotes[quote][0])}, PDF p. {quotes[quote][1]}
                </small>
              </p>
            )}
          </div>
          {!quote ? (
            selected.links.some(available) ? (
              <>
                <p className="prompt">Choose support from your collection.</p>
                <div className="stack battle-options">
                  {quotePool(g, point).map((id) => (
                    <Option
                      key={id}
                      data-quote={id}
                      className="battle-quote"
                      onClick={() => draft({ point, quote: id })}
                    >
                      {quotation(id)}{' '}
                      <small>
                        {label(quotes[id][0])} · p. {quotes[id][1]}
                      </small>
                    </Option>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="prompt">This point needs another card.</p>
                <p>Open a missing card in the notebook and collect it. Return here to use the line.</p>
                <div className="stack recover">
                  {selected.links
                    .filter((id) => !used.includes(id))
                    .map((id) => {
                      const i = scenes.findIndex((s) => s.cards.some((c) => c[0] === id))
                      return (
                        <button className="plain-btn" key={id} onClick={() => open('notebook', i)}>
                          <BookOpen size={18} />
                          {scenes[i].title} · {cardById[id][2]}
                        </button>
                      )
                    })}
                </div>
              </>
            )
          ) : (
            <>
              <p className="prompt">Which reading connects the wording to the point?</p>
              <div className="stack battle-options">
                {readingPool(quote, point).map((id, i) => (
                  <Option
                    key={id}
                    num={String.fromCharCode(65 + i)}
                    active={analysis === id}
                    data-reading={id}
                    onClick={() => draft({ point, quote, analysis: id })}
                  >
                    {boss.readings[id]}
                  </Option>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {error && (
        <div role="status" className="feedback wrong">
          <CircleAlert size={20} />
          <div>
            <b>{error === 'quote' ? 'Point and quotation do not match.' : 'Check the analysis.'}</b>{' '}
            {error === 'quote'
              ? selected.hint
              : 'The quotation fits. Look for a reading of the words or action in that line.'}
          </div>
        </div>
      )}
      <div className="actions">
        {active > 0 ? (
          <button className="subtle-btn" onClick={() => draft(active === 2 ? { point } : {})}>
            <ArrowLeft size={16} />
            {active === 2 ? 'Change quotation' : 'Change point'}
          </button>
        ) : (
          <button className="subtle-btn" onClick={() => open('notebook')}>
            <BookOpen size={17} />
            Evidence
          </button>
        )}
        {quote && (
          <button className="action" disabled={!analysis} onClick={strike}>
            <Swords size={19} />
            Strike shield
          </button>
        )}
      </div>
      {changing && (
        <Dialog title="Change position?" onClose={() => setChanging(false)}>
          <p>
            This will reset your argument and restore the three shields. You keep your evidence, writing and
            checkpoint results.
          </p>
          <div className="actions">
            <button className="plain-btn" onClick={() => setChanging(false)}>
              Keep argument
            </button>
            <button className="action" onClick={reset}>
              Change position
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}

export function Boss() {
  const { g, update, go, open } = useGame()
  const [justWon, reveal] = useState(false)
  const won = complete(g)
  const round = g.chains.length
  function finish(c: Chain) {
    update((s) => ({ chains: [...s.chains, c], draft: blankChain() }))
    reveal(true)
  }
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [g.position, g.draft.point, g.draft.quote, round, justWon])
  return (
    <main className="battle">
      <div className="boss-id">
        <Flourish>Final challenge</Flourish>
        <h1>{boss.title}</h1>
        <Shields />
        <p>{round} / 3 shields broken</p>
        <button className="ghost" onClick={() => open('journey')}>
          Journey
        </button>
      </div>
      <section className="battle-board paper arrive" key={round}>
        {justWon || won ? (
          <div className="broken-result">
            <ShieldCheck size={44} />
            <small className="kicker">
              {won ? 'Three shields broken' : 'Shield ' + numerals[round - 1] + ' broken'}
            </small>
            <h2>{won ? 'Your argument stands' : 'The links hold'}</h2>
            <ChainSummary chain={g.chains[round - 1]} index={round - 1} />
            <div className="actions">
              <Action onClick={() => (won ? go('results') : reveal(false))}>
                {won ? 'See results' : 'Next shield'}
              </Action>
            </div>
          </div>
        ) : g.position === -1 ? (
          <ChoosePosition />
        ) : (
          <ChainEditor finish={finish} />
        )}
      </section>
    </main>
  )
}
