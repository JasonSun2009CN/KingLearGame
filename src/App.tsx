import { Boss } from './components/Boss'
import { Results, PrintNotes } from './components/Results'
import { Panels } from './components/Panels'
import { Soundscape } from './art/Soundscape'
import { Atmosphere } from './art/Atmosphere'
import { Court, Fall } from './components/Court'
import { Archive } from './components/Archive'
import { Quiz } from './components/Quiz'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { restore, storageKey } from './progress'
import { GameContext, patchChapter, type Change, type Game, type Panel } from './game'
import { art } from './content'
import { Header, Sky } from './components/Shared'

export function App() {
  const [initial] = useState(restore)
  const [g, set] = useState(initial.game)
  const [unreadable, protect] = useState(initial.unreadable)
  const [round, reset] = useState(0)
  const [panel, show] = useState<Panel | null>(null)
  const [tab, setTab] = useState(-1)
  const [message, notify] = useState('')
  const [saving, save] = useState(true)
  const timer = useRef(0)
  const main = useRef<HTMLDivElement>(null)
  const story = g.story[g.index]
  const update: Change = (next) => set((s) => ({ ...s, ...(typeof next === 'function' ? next(s) : next) }))
  const open: Game['open'] = (next, selected) => {
    show(next)
    if (selected !== undefined || next === null) setTab(selected ?? -1)
  }
  const replaceGame: Game['replaceGame'] = (next) => {
    open(null)
    protect(false)
    set(next)
    reset((n) => n + 1)
  }
  const go: Game['go'] = (route, index = 0) => {
    open(null)
    update({ route, index })
  }
  const chapter: Game['chapter'] = (delta) => update((s) => ({ story: patchChapter(s, delta) }))
  const settings: Game['settings'] = (patch) => update((s) => ({ prefs: { ...s.prefs, ...patch } }))
  function toast(text: string) {
    clearTimeout(timer.current)
    notify(text)
    timer.current = window.setTimeout(() => notify(''), 2500)
  }
  useEffect(() => {
    if (unreadable) {
      save(false)
      return
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify(g))
      save(true)
    } catch {
      save(false)
    }
  }, [g, unreadable])
  useLayoutEffect(() => {
    document.documentElement.dataset.motion = String(g.prefs.motion)
    document.documentElement.dataset.large = String(g.prefs.large)
  }, [g.prefs])
  const screen = round + '-' + g.route + '-' + g.index + '-' + story.phase
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    main.current?.focus({ preventScroll: true })
  }, [screen])
  const fromCourt = g.route === 'court'
  const boss = g.route === 'boss' || g.route === 'results'
  const scene = boss ? 'wrath' : fromCourt ? (g.index === 0 ? 'corridor' : 'court') : 'sky'
  const reading = fromCourt && ['notes', 'quiz', 'write'].includes(story.phase)
  const classes = [
    'game',
    'loc-' + g.route,
    reading ? 'mode-read' : '',
    fromCourt && g.index === 3 ? 'cold' : '',
  ].join(' ')
  const game: Game = { g, update, go, open, chapter, settings, toast, saving, panel, replaceGame, unreadable }
  return (
    <GameContext.Provider value={game}>
      <div className={classes}>
        <div className="backdrop" aria-hidden="true">
          <div
            className="paint-bg"
            style={{
              backgroundImage: 'url(' + art(scene) + ')',
              transformOrigin: g.route === 'archive' ? 14 + g.index * 18 + '% 56%' : undefined,
            }}
          />
        </div>
        <Atmosphere />
        <div className="wash" aria-hidden="true" />
        <Header />
        <div ref={main} className="screen" tabIndex={-1} data-route={g.route} key={screen}>
          {g.route === 'archive' ? (
            <Archive />
          ) : g.route === 'skyCheck' ? (
            <Quiz lane="p" />
          ) : fromCourt ? (
            <Court />
          ) : g.route === 'fall' ? (
            <Fall />
          ) : g.route === 'boss' ? (
            <Boss />
          ) : g.route === 'results' ? (
            <Results />
          ) : (
            <Sky />
          )}
        </div>
        <Panels tab={tab} />
        <Soundscape />
        {message && (
          <div className="toast" role="status">
            {message}
          </div>
        )}
      </div>
      <PrintNotes />
    </GameContext.Provider>
  )
}
