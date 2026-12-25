import { archives, asArray, boss, cardById, lanes, questions, scenes, targetScore } from './content'
import { blankArchive, complete, fresh, problem, type Chain, type State } from './game'

export const storageKey = 'king-lear-quest:v1'
export const maxSaveBytes = 2_000_000

function requireField(ok: unknown): asserts ok {
  if (!ok) throw new Error('Unrecognised progress file')
}
const inRange = (v: number, count: number) => Number.isInteger(v) && v >= 0 && v < count
const flag = (v: boolean) => typeof v === 'boolean'
const unique = <T>(a: T[]) => Array.isArray(a) && new Set(a).size === a.length
const indices = (a: number[], n: number) => unique(a) && a.every((i) => inRange(i, n))
const record = (v: object) => v !== null && typeof v === 'object' && !Array.isArray(v)
const questionExists = (id: string) => typeof id === 'string' && Object.hasOwn(questions, id)
const cardExists = (id: string) => typeof id === 'string' && Object.hasOwn(cardById, id)

// Both localStorage and user-selected backups cross the same validation boundary.
// Reject dangling content references before a component can try to display them.
export function readProgress(raw: string): State {
  requireField(raw.length <= maxSaveBytes)
  const g = JSON.parse(raw) as State
  requireField(g.version === 1 && inRange(g.index, scenes.length))
  requireField(['sky', 'archive', 'skyCheck', 'fall', 'court', 'boss', 'results'].includes(g.route))
  requireField(typeof g.essay === 'string' && g.essay.length <= 32000 && flag(g.courtOpen))
  requireField(indices(g.seals, archives.length) && unique(g.cards) && g.cards.every(cardExists))
  const { prefs } = g
  requireField(
    record(prefs) &&
      [prefs.sound, prefs.large, prefs.gloss, prefs.motion].every(flag) &&
      inRange(prefs.volume - 1, 100) &&
      typeof prefs.volume === 'number',
  )

  // Earlier v1 saves recorded completed seals without the partial activity.
  if (g.work === undefined) g.work = archives.map((_, i) => ({ ...blankArchive(), won: g.seals.includes(i) }))
  requireField(Array.isArray(g.work) && g.work.length === archives.length)
  g.work.forEach((w, i) => {
    const n = archives[i].items?.length || 0
    requireField(flag(w.won) && (!w.won || g.seals.includes(i)) && inRange(w.page, 2) && indices(w.order, n))
    requireField(w.choice === null || (inRange(w.choice, n) && !w.order.includes(w.choice)))
  })

  requireField(Array.isArray(g.story) && g.story.length === scenes.length)
  g.story.forEach((step, i) => {
    const scene = scenes[i]
    requireField(['intro', 'watch', 'explore', 'notes', 'quiz', 'write'].includes(step.phase))
    requireField(inRange(step.beat, scene.lines.length) && flag(step.done) && flag(step.reviewed))
    requireField(step.decision === undefined || inRange(step.decision, scene.puzzle.options?.length || 1))
    requireField(
      typeof step.writing === 'string' &&
        step.writing.length <= 1800 &&
        indices(step.ratings, scene.transfer.criteria.length),
    )
  })

  requireField(record(g.attempts) && record(g.quizzes))
  for (const [id, list] of Object.entries(g.attempts)) {
    requireField(questionExists(id) && Array.isArray(list) && list.length)
    const q = questions[id]
    for (const entry of list)
      requireField(indices(entry, q.options.length) && entry.length === asArray(q.answer).length)
  }
  requireField(
    unique(g.echoes) && g.echoes.every((id) => questionExists(id) && Object.hasOwn(g.attempts, id)),
  )
  for (const [key, run] of Object.entries(g.quizzes)) {
    requireField(lanes.includes(key) && run.key === key && flag(run.done) && flag(run.submitted))
    requireField(Array.isArray(run.queue) && run.queue.length && run.queue.every(questionExists))
    requireField(unique(run.earned) && run.earned.every((id) => questionExists(id) && id[0] === key))
    if (run.done)
      requireField(
        run.cursor === run.queue.length &&
          run.earned.length >= targetScore(key) &&
          !run.submitted &&
          indices(run.selection, 0),
      )
    else {
      requireField(inRange(run.cursor, run.queue.length))
      const q = questions[run.queue[run.cursor]]
      const n = asArray(q.answer).length
      requireField(
        indices(run.selection, q.options.length) &&
          run.selection.length <= n &&
          (!run.submitted || run.selection.length === n),
      )
    }
  }

  requireField(g.position === -1 || inRange(g.position, boss.positions.length))
  requireField(Array.isArray(g.chains) && g.chains.length <= 3)
  const checkChain = (chain: Chain, i: number, final: boolean) => {
    const { point, quote, analysis } = chain
    if (!final && point === '' && quote === '' && analysis === '') return
    const side = boss.positions[g.position]?.sides[i]
    const option = boss.points.find((p) => p.id === point)
    requireField(option && (side === 'either' || side === option.side))
    requireField(!g.chains.slice(0, i).some((c) => c.point === point || c.quote === quote))
    requireField(quote === '' || g.cards.includes(quote))
    requireField(
      analysis === '' ||
        (quote !== '' && typeof analysis === 'string' && Object.hasOwn(boss.readings, analysis)),
    )
    if (final) requireField(!problem(chain))
  }
  g.chains.forEach((chain, i) => checkChain(chain, i, true))
  checkChain(g.draft, g.chains.length, false)
  if (g.route === 'results') requireField(complete(g))
  return g
}

export function restore(): { game: State; unreadable: boolean } {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(storageKey)
    if (raw) return { game: readProgress(raw), unreadable: false }
  } catch {
    return { game: fresh(), unreadable: raw !== null }
  }
  return { game: fresh(), unreadable: false }
}

export function downloadText(name: string, contents: string, mime = 'text/plain') {
  const link = document.createElement('a')
  const blob = new Blob([contents + '\n'], { type: mime + ';charset=utf-8' })
  const url = URL.createObjectURL(blob)
  link.href = url
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
