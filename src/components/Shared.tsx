import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  X,
  BookOpen,
  Map as MapIcon,
  HelpCircle,
  Settings,
  Volume2,
  VolumeX,
  Sparkle,
  ChevronRight,
  LockKeyhole,
} from 'lucide-react'
import { useEffect, useRef, type CSSProperties, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { useGame, allSeals, canOpen } from '../game'
import { archiveBounds, archives, art, label, numerals, portraits, quotes } from '../content'

export function Crown({ className = '' }: { className?: string }) {
  return (
    <svg className={'crown ' + className} viewBox="0 0 60 50" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="regalia" x1="0" x2="0.5" y1="0.2" y2="1">
          <stop stopColor="#fff1b6" />
          <stop offset=".5" stopColor="#ffd375" />
          <stop offset=".8" stopColor="#be782a" />
          <stop offset="1" stopColor="#ffe4a1" />
        </linearGradient>
      </defs>
      <g fill="url(#regalia)">
        <path d="M6 17 17 24 15 12Q23 29 30 6Q37 29 45 12L43 24 54 17 48 38Q30 34 12 38ZM13 40Q30 36 47 40L46 44Q30 41 14 44Z" />
        <path d="M26 5 30 0 34 5 30 10ZM0 13 5 11 9 16 5 20ZM60 13 55 11 51 16 55 20Z" />
        <circle cx="15" cy="12" r="2.2" />
        <circle cx="45" cy="12" r="2.2" />
      </g>
      <path fill="#293249" d="M25 26 30 17 35 26 30 32ZM15 29 17 26 20 29 18 32ZM45 29 43 26 40 29 42 32Z" />
      <path d="M8 47Q30 42 52 47" stroke="#f6d78f" strokeWidth="1.3" />
    </svg>
  )
}

export function Flourish({ children }: { children: ReactNode }) {
  return (
    <div className="flourish">
      <i />
      {children}
      <i />
    </div>
  )
}

export function Frame() {
  const corners = [0, 1, 2, 3]
  return (
    <span className="frame" aria-hidden="true">
      {corners.map((i) => (
        <svg key={i} viewBox="0 0 56 56" fill="none" className={'filigree corner-' + i}>
          <path d="M2 55V12Q11 10 12 2H55M6 38V16Q15 15 16 6H38" stroke="currentColor" strokeWidth="1.4" />
          <path
            fill="currentColor"
            d="M10 9Q16 8 22 13Q16 14 10 9M9 10Q14 15 13 22Q8 16 9 10M15 15Q24 15 27 26Q17 24 15 15ZM20 6Q31 5 44 6L31 9Z M6 20Q5 31 6 44L9 31Z"
          />
          <path d="M29 16q-4-7-8-3t13 5M16 29q-7-4-3-8t5 13" stroke="currentColor" strokeWidth="1" />
          <path d="M26 30L30 26 34 30 30 34Z" fill="currentColor" />
        </svg>
      ))}
    </span>
  )
}

export function ArtPanel({ index }: { index: number }) {
  const w = archiveBounds[index + 1] - archiveBounds[index] - 4
  return (
    <span
      className="painted"
      aria-hidden="true"
      style={{
        backgroundImage: 'url(' + art('archives') + ')',
        backgroundSize: (1983 / w) * 100 + '% 100%',
        backgroundPosition: ((archiveBounds[index] + 2) / (1983 - w)) * 100 + '% 0',
      }}
    />
  )
}
export function Portrait({ name }: { name: string }) {
  const [atlas, x1, x2, top, bottom] = portraits[name]
  return (
    <span
      aria-hidden="true"
      className="portrait"
      style={
        {
          '--aspect': (x2 - x1) / (bottom - top),
          aspectRatio: x2 - x1 + ' / ' + (bottom - top),
          backgroundImage: 'url(' + art(atlas) + ')',
          backgroundSize: 167200 / (x2 - x1) + '% ' + 94100 / (bottom - top) + '%',
          backgroundPosition: (100 * x1) / (1672 - x2 + x1) + '% ' + (100 * top) / (941 - bottom + top) + '%',
        } as CSSProperties
      }
    />
  )
}

export function Quote({
  id,
  cite = true,
  className = '',
}: {
  id: string
  cite?: boolean
  className?: string
}) {
  const [who, page, text] = quotes[id]
  return (
    <figure className={'quote ' + className}>
      <blockquote>“{text}”</blockquote>
      {cite && (
        <figcaption>
          {label(who)} <b>·</b> 1.1 <b>·</b> PDF p. {page}
        </figcaption>
      )}
    </figure>
  )
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>
export function Action({ children, className = '', ...props }: ButtonProps) {
  return (
    <button type="button" className={'action ' + className} {...props}>
      {children}
      <ArrowRight size={18} />
    </button>
  )
}
export function Back({ children, onClick, ...props }: ButtonProps) {
  return (
    <button className="back ghost" onClick={onClick} {...props}>
      <ChevronLeft size={17} />
      {children || 'Back'}
    </button>
  )
}

export function Header() {
  const { g, open, settings, saving } = useGame()
  const soundLabel = g.prefs.sound ? 'Mute sound' : 'Enable sound'
  return (
    <header className="hud">
      <button
        type="button"
        className="brand"
        aria-label="King Lear Quest · Open journey"
        onClick={() => open('journey')}
      >
        <Crown />
        <span>
          King Lear <em>Quest</em>
        </span>
      </button>
      <nav aria-label="Game controls">
        {!saving && (
          <span role="status" className="save-warning">
            Save unavailable
          </span>
        )}
        <button className="hud-btn note-btn" onClick={() => open('notebook')}>
          <BookOpen />
          <span>
            <span className="sr">Witness’s </span>Notebook
          </span>
          {g.cards.length > 0 && (
            <small>
              {g.cards.length}
              <span className="sr"> of 20 cards collected</span>
            </small>
          )}
        </button>
        <button
          className="hud-btn round"
          aria-pressed={g.prefs.sound}
          title={soundLabel}
          aria-label={soundLabel}
          onClick={() => settings({ sound: !g.prefs.sound })}
        >
          {g.prefs.sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          className="hud-btn round"
          title="Settings"
          aria-label="Settings"
          onClick={() => open('settings')}
        >
          <Settings />
        </button>
      </nav>
    </header>
  )
}
export function FootLinks() {
  const { open } = useGame()
  return (
    <footer className="footlinks">
      <button onClick={() => open('journey')}>
        <MapIcon size={20} />
        <span>Journey</span>
      </button>
      <button onClick={() => open('help')}>
        <HelpCircle size={20} />
        <span>How to play</span>
      </button>
    </footer>
  )
}

export function Dialog({
  title,
  children,
  onClose,
  wide = false,
  eyebrow,
}: {
  title: string
  children: ReactNode
  onClose: () => void
  wide?: boolean
  eyebrow?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = ref.current!
    const previous = document.activeElement as HTMLElement | null
    node.showModal()
    const escape = (e: Event) => {
      e.preventDefault()
      onClose()
    }
    node.addEventListener('cancel', escape)
    return () => {
      node.removeEventListener('cancel', escape)
      node.close()
      previous?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={'dialog paper ' + (wide ? 'modal-wide' : '')}
      aria-label={title}
      onClick={(e) => {
        if (e.target === ref.current) {
          const box = ref.current!.getBoundingClientRect()
          if (e.clientY < box.top || e.clientY > box.bottom || e.clientX < box.left || e.clientX > box.right)
            onClose()
        }
      }}
    >
      <div className="modal-head">
        <div>
          {eyebrow && <small className="kicker">{eyebrow}</small>}
          <h2>{title}</h2>
        </div>
        <button type="button" className="close" aria-label="Close" onClick={onClose}>
          <X />
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  )
}

export function Sky() {
  const { g, go, toast } = useGame()
  const ready = allSeals(g)
  const passed = g.quizzes.p?.done
  return (
    <main className="sky-screen" aria-label="Prologue">
      <div className="sky-heading">
        <Flourish>Prologue</Flourish>
        <h1>The Sky Archive</h1>
        <p>{ready ? 'The path to Lear’s court is open.' : 'Gather five seals to enter Lear’s court.'}</p>
      </div>
      <div className="sky-deck" aria-label="Archives">
        <div className="light-trail" aria-hidden="true">
          <svg width="100%" height="100%" viewBox="0 0 1500 400" preserveAspectRatio="none">
            <path
              d="M-40 265C220 425 270 121 490 213S664 177 810 171 1108 361 1240 271 1427 106 1550 160"
              fill="none"
              stroke="#fff7cf"
              strokeWidth="2.2"
            />
            <path
              d="M-40 276C225 402 273 112 490 215S666 185 805 177 1109 340 1240 262 1435 82 1550 180"
              fill="none"
              stroke="#ffdc83"
              strokeWidth="1.3"
            />
          </svg>
        </div>
        {archives.map((a, i) => {
          const owned = g.seals.includes(i),
            locked = !canOpen(g, i)
          const state = owned ? 'earned' : locked ? 'locked' : 'current'
          return (
            <button
              key={a.title}
              className={'tarot ' + state}
              data-archive={i}
              aria-disabled={locked}
              style={
                {
                  '--idx': i,
                  '--turn': (i - 2) * 2.45 + 'deg',
                  '--arc': Math.abs(i - 2) ** 2 * 2.6 + '%',
                } as CSSProperties
              }
              onClick={() =>
                locked ? toast('Earn the ' + archives[i - 1].title + ' seal first.') : go('archive', i)
              }
            >
              <span className="tarot-face">
                <ArtPanel index={i} />
                <span className="tarot-shade" />
                <Frame />
                <span className="tarot-number">{numerals[i]}</span>
                <span className="tarot-label">{a.title}</span>
                <span className="tarot-foot">
                  {locked ? (
                    <>
                      <LockKeyhole />
                      <span className="sr">Locked</span>
                    </>
                  ) : owned ? (
                    <>
                      <Check /> Collected
                    </>
                  ) : (
                    <>
                      Explore <ArrowRight />
                    </>
                  )}
                </span>
              </span>
              {!locked && !owned && (
                <span className="glimmers" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="sky-status">
        {ready ? (
          <Action onClick={() => go(passed ? 'fall' : 'skyCheck')}>
            {passed ? 'Enter the court' : g.quizzes.p ? 'Resume check' : 'Take the archive check'}
          </Action>
        ) : (
          <>
            <div className="seals" aria-hidden="true">
              {archives.map((_, i) => (
                <span key={i} className={g.seals.includes(i) ? 'earned' : ''}>
                  <Sparkle size={14} />
                </span>
              ))}
            </div>
            <div>{g.seals.length} / 5 seals collected</div>
          </>
        )}
      </div>
      <FootLinks />
    </main>
  )
}

export function ScreenBar({
  back,
  label,
  children,
}: {
  back: () => void
  label: string
  children?: ReactNode
}) {
  return (
    <div className="screenbar">
      <button className="ghost" onClick={back}>
        <ArrowLeft size={17} />
        {label}
      </button>
      {children}
    </div>
  )
}
export function Option({
  num,
  children,
  active,
  className = '',
  ...props
}: ButtonProps & { num?: number | string; active?: boolean }) {
  return (
    <button
      type="button"
      className={'option ' + (active ? 'selected ' : '') + className}
      aria-pressed={active}
      {...props}
    >
      {num != null && <span className="option-num">{num}</span>}
      <span>{children}</span>
      {active && <Check className="option-check" size={18} />}
    </button>
  )
}

export function ArchiveWin({ i, onDone, onReplay }: { i: number; onDone: () => void; onReplay: () => void }) {
  const { go } = useGame()
  const next = i === archives.length - 1
  return (
    <div className="win-block">
      <div className="seal-mark">
        <Sparkle fill="currentColor" />
      </div>
      <small className="kicker" role="status">
        Seal {numerals[i]} earned
      </small>
      <h2>{archives[i].title}</h2>
      <p>{archives[i].link}</p>
      <div className="actions">
        <button className="plain-btn" onClick={onDone}>
          Back to sky
        </button>
        <button className="subtle-btn" onClick={onReplay}>
          Replay this activity
        </button>
        <button className="action" onClick={() => (next ? go('skyCheck') : go('archive', i + 1))}>
          {next ? 'Archive check' : archives[i + 1].title}
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
