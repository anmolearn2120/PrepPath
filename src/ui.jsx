import React, { useEffect, useRef } from 'react'
import {
  BookOpen,
  Brain,
  Calculator,
  Globe2,
  BookOpenText,
  Monitor,
  ChartPie,
  Keyboard,
  Languages,
  Cog,
  HardHat,
  Zap,
  ClipboardList,
  Layers,
  Files,
  History,
  X,
  ArrowRight,
  ChevronRight,
  Bookmark,
} from 'lucide-react'
import { bank, papers, progress, nameOf, stats } from './engine.js'
import { usePaper } from './archive.js'
export const types = [
  {
    id: 'chapter',
    name: 'Chapter-wise mocks',
    desc: '25 questions on one topic',
    icon: BookOpenText,
    color: 'purple',
  },
  {
    id: 'subject',
    name: 'Subject-wise mocks',
    desc: '25-question sectional tests',
    icon: Layers,
    color: 'blue',
  },
  {
    id: 'full',
    name: 'Full-length mocks',
    desc: 'Practise the complete exam',
    icon: ClipboardList,
    color: 'green',
  },
  {
    id: 'paper',
    name: 'Previous year papers',
    desc: 'Attempt real exam papers',
    icon: Files,
    color: 'orange',
  },
]
export const subjectStyles = {
  q: [Calculator, 'blue'],
  r: [Brain, 'purple'],
  e: [BookOpen, 'green'],
  g: [Globe2, 'orange'],
  c: [Monitor, 'blue'],
  civil: [HardHat, 'orange'],
  electrical: [Zap, 'purple'],
  mechanical: [Cog, 'green'],
  m: [ChartPie, 'orange'],
  h: [Languages, 'purple'],
  dest: [Keyboard, 'purple'],
}
export const typeName = (kind) => types.find((t) => t.id === kind)?.name
export function Tile({ icon: Icon, color = 'purple', size = 22 }) {
  return (
    <span className={'tile ' + color}>
      <Icon size={size} strokeWidth={1.9} />
    </span>
  )
}
export function SubjectTile({ s }) {
  const [icon, color] = subjectStyles[s] || [BookOpenText, 'blue']
  return <Tile icon={icon} color={color} />
}
export function Bar({ value, color = 'purple' }) {
  return (
    <div className={'bar ' + color}>
      <i style={{ width: Math.min(value, 100) + '%' }} />
    </div>
  )
}
export function SubjectLine({ app, s, stage }) {
  const p = progress(app.data, stage, s)
  return (
    <button className="subjectLine" onClick={() => app.openSubject(s, stage)}>
      <SubjectTile s={s} />
      <div className="grow">
        <div className="between">
          <strong>{nameOf(s)}</strong>
          <span className="pct">{p.pct}%</span>
        </div>
        <Bar value={p.pct} color={subjectStyles[s]?.[1]} />
        <div className="submeta">
          {p.done} of {p.total} chapters completed
        </div>
      </div>
      <ChevronRight size={17} className="faint" />
    </button>
  )
}
export function Empty({ icon: Icon = Bookmark, title, desc, children }) {
  return (
    <div className="empty">
      <Tile icon={Icon} size={26} />
      <h3>{title}</h3>
      <p>{desc}</p>
      {children}
    </div>
  )
}
export function Modal({ title, children, onClose, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const before = document.activeElement,
      old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => {
      document.body.style.overflow = old
      before?.focus?.({ preventScroll: true })
    }
  }, [])
  return (
    <div
      className="shade"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
        if (e.key === 'Tab') {
          const targets = ref.current.querySelectorAll('button:not(:disabled),input,select,a[href]')
          if (!e.shiftKey && targets[targets.length - 1] === document.activeElement) {
            e.preventDefault()
            targets[0]?.focus()
          }
          if (e.shiftKey && targets[0] === document.activeElement) {
            e.preventDefault()
            targets[targets.length - 1]?.focus()
          }
        }
      }}
    >
      <section
        className={'modal panel' + (wide ? ' wide' : '')}
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex="-1"
      >
        <div className="between modalHead">
          <h2>{title}</h2>
          <button className="iconbtn" aria-label="Close" onClick={onClose}>
            <X size={21} />
          </button>
        </div>
        {children}
      </section>
    </div>
  )
}
export function Start({ app, kind = 'full', extra = {}, children, outline = false }) {
  return (
    <button className={outline ? 'btn outline' : 'btn'} onClick={() => app.prepare({ kind, ...extra })}>
      {children || (
        <>
          Start test <ArrowRight size={16} />
        </>
      )}
    </button>
  )
}
export function Recent({ app, limit }) {
  const sessions = stats(app.data).sessions
  return (
    <section className="panel recent">
      <div className="between">
        <h2>{limit ? 'Recent attempts' : 'Test history'}</h2>
        {limit && sessions.length > 0 && (
          <button className="link" onClick={() => app.go('My Progress')}>
            View all <ArrowRight size={15} />
          </button>
        )}
      </div>
      {!sessions.length ? (
        <Empty
          title="No attempts yet"
          icon={History}
          desc="Your results and answer reviews will appear here after your first test."
        >
          <button className="link" onClick={() => app.go('Mock Tests')}>
            Explore mock tests <ArrowRight size={16} />
          </button>
        </Empty>
      ) : (
        sessions.slice(0, limit).map((a) => (
          <button className="historyRow" key={a.end} onClick={() => app.result(a)}>
            <Tile icon={types.find((v) => v.id === a.kind).icon} />
            <div className="grow">
              <strong>{a.title}</strong>
              <p>
                {new Date(a.end).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div>
              <strong>
                {a.score} / {a.max}
              </strong>
              <p>{a.accuracy}% accuracy</p>
            </div>
            <ChevronRight size={18} />
          </button>
        ))
      )}
    </section>
  )
}
// The markup comes only from the bundled exam bank. Diagrams can be expanded for easier reading.
export function Content({ text }) {
  if (text.startsWith('@') && /^@[a-z0-9]+\/\d+\/[0-4]$/.test(text)) {
    return <PaperContent refText={text} />
  }
  return <RichContent text={text} />
}
function PaperContent({ refText }) {
  const [pid, i, j] = refText.slice(1).split('/')
  const { rows, error, retry } = usePaper(pid)
  if (error)
    return j === '0' ? (
      <button className="btn outline" onClick={retry}>
        Reload paper
      </button>
    ) : (
      <span>Unavailable</span>
    )
  return rows ? <RichContent text={rows[i][j]} /> : <span>Loading…</span>
}
function RichContent({ text }) {
  const [zoom, setZoom] = React.useState(null)
  const markup = React.useMemo(() => ({ __html: text }), [text])
  return (
    <>
      <span
        className="content"
        onClick={(e) => {
          if (e.target.tagName === 'IMG' && e.target.width > 110 && !e.target.closest('button.option')) {
            e.stopPropagation()
            e.preventDefault()
            setZoom({ src: e.target.src, width: e.target.naturalWidth })
          }
        }}
        dangerouslySetInnerHTML={markup}
      />
      {zoom && (
        <span
          className="zoom"
          role="dialog"
          onClick={(e) => {
            e.stopPropagation()
            e.preventDefault()
            setZoom(null)
          }}
        >
          <span className="zoomScroll">
            <img
              src={zoom.src}
              style={{ minWidth: Math.max(400, zoom.width * 1.35) }}
              alt="Expanded question diagram"
            />
          </span>
          <span>Scroll to read · Tap to close</span>
        </span>
      )}
    </>
  )
}
