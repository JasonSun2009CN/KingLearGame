import { createContext, useContext } from 'react'
import { archives, boss, correct, lanes, questions, scenes, targetScore } from './content'

export type Route = 'sky' | 'archive' | 'skyCheck' | 'fall' | 'court' | 'boss' | 'results'
export type Phase = 'intro' | 'watch' | 'explore' | 'notes' | 'quiz' | 'write'
export type Screen = { route: Route; index?: number }
export type Panel =
  | 'help'
  | 'settings'
  | 'journey'
  | 'sources'
  | 'notebook'
  | 'restart'
  | 'mistakes'
  | 'recall'
  | 'quotes'
  | 'retry'
export type Chapter = {
  phase: Phase
  beat: number
  decision?: number
  writing: string
  reviewed: boolean
  ratings: number[]
  done: boolean
}
export type Run = {
  key: string
  queue: string[]
  cursor: number
  selection: number[]
  submitted: boolean
  done: boolean
  earned: string[]
}
export type Chain = { point: string; quote: string; analysis: string }
export type ArchiveWork = { order: number[]; choice: number | null; page: number; won: boolean }
export const blankArchive = (): ArchiveWork => ({ order: [], choice: null, page: 0, won: false })
export type Settings = { sound: boolean; volume: number; motion: boolean; large: boolean; gloss: boolean }
export type State = {
  version: 1
  essay: string
  route: Route
  index: number
  seals: number[]
  work: ArchiveWork[]
  courtOpen: boolean
  story: Chapter[]
  cards: string[]
  quizzes: Record<string, Run>
  attempts: Record<string, number[][]>
  echoes: string[]
  position: number
  chains: Chain[]
  draft: Chain
  prefs: Settings
}
export const blankChain = (): Chain => ({ point: '', quote: '', analysis: '' })
export const fresh = (): State => ({
  version: 1,
  essay: '',
  route: 'sky',
  index: 0,
  seals: [],
  work: archives.map(blankArchive),
  courtOpen: false,
  cards: [],
  story: scenes.map(() => ({
    phase: 'intro',
    beat: 0,
    writing: '',
    reviewed: false,
    ratings: [],
    done: false,
  })),
  quizzes: {},
  attempts: {},
  echoes: [],
  position: -1,
  chains: [],
  draft: blankChain(),
  prefs: {
    sound: false,
    volume: 65,
    motion: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    large: false,
    gloss: false,
  },
})
export const add = <T>(list: T[], value: T) => (list.includes(value) ? list : [...list, value])
export const toggle = <T>(list: T[], value: T) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
export const patchChapter = (state: State, change: Partial<Chapter>, index = state.index) =>
  state.story.map((entry, i) => (i === index ? { ...entry, ...change } : entry))
export const started = (g: State) => g.seals.length > 0 || g.route !== 'sky'
export const canEnter = (g: State, i: number) => (i === 0 ? g.courtOpen : g.story[i - 1].done)
export const canRead = (g: State, i: number) =>
  g.story[i].done || ['explore', 'notes', 'quiz', 'write'].includes(g.story[i].phase)
export const canOpen = (g: State, i: number) => i === 0 || g.seals.includes(i - 1)
export const allSeals = (g: State) => g.seals.length === archives.length
export const complete = (g: State) => g.chains.length === 3
export const quizIds = (key: string) => Object.keys(questions).filter((id) => id.startsWith(key))
export const firstRight = (g: State, key?: string) =>
  Object.keys(g.attempts).filter(
    (id) => (!key || id[0] === key) && correct(g.attempts[id][0], questions[id].answer),
  ).length
export const errors = (g: State) =>
  Object.keys(g.attempts).filter((id) => g.attempts[id].some((a) => !correct(a, questions[id].answer)))

export function startRun(g: State, key: string): Partial<State> {
  if (g.quizzes[key]) return {}
  const quiz: Run = {
    key,
    queue: [...g.echoes, ...quizIds(key)],
    cursor: 0,
    selection: [],
    submitted: false,
    done: false,
    earned: [],
  }
  return { quizzes: { ...g.quizzes, [key]: quiz } }
}
export function patchRun(g: State, run: Run, change: Partial<Run>): Partial<State> {
  return { quizzes: { ...g.quizzes, [run.key]: { ...run, ...change } } }
}
export function submitRun(g: State, run: Run): Partial<State> {
  if (run.submitted || run.done) return {}
  const id = run.queue[run.cursor]
  const right = correct(run.selection, questions[id].answer)
  const next = right && id[0] === run.key ? add(run.earned, id) : run.earned
  return {
    ...patchRun(g, run, { submitted: true, earned: next }),
    attempts: { ...g.attempts, [id]: [...(g.attempts[id] || []), run.selection] },
    echoes: right ? g.echoes.filter((x) => x !== id) : add(g.echoes, id),
  }
}
export function advanceRun(g: State, run: Run): Partial<State> {
  if (!run.submitted || run.done) return {}
  const cursor = run.cursor + 1
  const queue = [...run.queue]
  if (cursor === queue.length) {
    if (run.earned.length < targetScore(run.key)) {
      // Only missed questions return. An echo never lowers this checkpoint's score.
      queue.push(...quizIds(run.key).filter((id) => !run.earned.includes(id)))
    } else if (run.key === lanes.at(-1)) {
      // There is no following scene. Offer a final echo of any remaining first miss.
      queue.push(...g.echoes.filter((id) => g.attempts[id].length === 1))
    }
  }
  return patchRun(g, run, { cursor, queue, submitted: false, selection: [], done: cursor === queue.length })
}
export function pointsFor(g: State) {
  const side = boss.positions[g.position]?.sides[g.chains.length]
  return boss.points.filter(
    (p) => (side === 'either' || side === p.side) && !g.chains.some((c) => c.point === p.id),
  )
}
export function problem(chain: Chain) {
  const point = boss.points.find((p) => p.id === chain.point)
  if (!point || !point.links.includes(chain.quote)) return 'quote'
  if (chain.analysis !== chain.quote) return 'analysis'
  return ''
}
export type Change = (next: Partial<State> | ((state: State) => Partial<State>)) => void
export interface Game {
  g: State
  update: Change
  open: (panel: Panel | null, tab?: number) => void
  go: (route: Route, index?: number) => void
  chapter: (step: Partial<Chapter>) => void
  settings: (step: Partial<Settings>) => void
  toast: (text: string) => void
  saving: boolean
  unreadable: boolean
  replaceGame: (snapshot: State) => void
  panel: Panel | null
}
export const GameContext = createContext<Game | null>(null)
export const useGame = () => useContext(GameContext)!
