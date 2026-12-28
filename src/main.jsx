import {
  AccountShell,
  useProgress,
  LoginModal,
  PasswordModal,
  AccountButtons,
  AccountInfo,
} from './account.jsx'
import React, { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  BookOpen,
  Layers3,
  ClipboardList,
  RotateCcw,
  ChartNoAxesCombined,
  Bookmark,
  Settings,
  GraduationCap,
  ChevronsUpDown,
  ChevronRight,
  CalendarDays,
  Bell,
  Menu,
  X,
  Target,
  Check,
  Search,
  Pencil,
  Timer,
} from 'lucide-react'
import { exams, stages, examNames } from './syllabus.js'
import {
  stats,
  makeMock,
  setNumbers,
  begin,
  finish,
  dateKey,
  remaining,
  advanceClock,
  retakeMock,
  withRevision,
} from './engine.js'
import { Modal, Tile, Bar } from './ui.jsx'
import { Dashboard, Subjects, Mocks, ProgressPage, Saved } from './pages.jsx'
import { Runner, Results, ConfirmTest } from './test.jsx'
import { ThemeButton, useTheme } from './theme.jsx'
import './style.css'
import './theme.css'
import './exam.css'
import './revision.css'
import { Revision } from './revision.jsx'
const nav = [
  ['Dashboard', LayoutDashboard],
  ['Syllabus', BookOpen],
  ['Subjects', Layers3],
  ['Mock Tests', ClipboardList],
  ['Revision', RotateCcw],
  ['My Progress', ChartNoAxesCombined],
  ['Saved Questions', Bookmark],
]
const toggle = (list, id) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id])
const addDay = (data, time) => [...new Set([...data.days, dateKey(time)])]
function useRoute() {
  const current = () => decodeURIComponent(location.hash.slice(1)) || 'Dashboard'
  const [route, update] = useState(current)
  useEffect(() => {
    const listener = () => {
      update(current())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', listener)
    return () => window.removeEventListener('hashchange', listener)
  }, [])
  function navigate(p, replace = false) {
    if (replace) history.replaceState(null, '', '#' + encodeURIComponent(p))
    else if (p !== current()) history.pushState(null, '', '#' + encodeURIComponent(p))
    update(p)
    window.scrollTo(0, 0)
  }
  return [route, navigate]
}
function App({ account, change }) {
  const { data, setData, err, saving, logout } = useProgress(account, change),
    [route, navigate] = useRoute()
  const [dialog, setDialog] = useState(null),
    [drawer, setDrawer] = useState(false)
  const [kind, setKind] = useState('chapter'),
    [filter, setFilter] = useState('')
  const [subject, setSubject] = useState(null),
    [stage, setStage] = useState(stages(data.exam)[0])
  const [now, setNow] = useState(Date.now)
  const exam = data.exam,
    a = data.active
  const result = data.sessions.find((s) => 'Results-' + s.end === route)
  const page = result
    ? 'Test results'
    : nav.some((n) => n[0] === route)
      ? route
      : route === 'Test' && a
        ? 'Test'
        : 'Dashboard'
  const update = (patch) => setData((old) => ({ ...old, ...patch }))
  const close = () => setDialog(null)
  const open = (name) => {
    setDrawer(false)
    setDialog(name)
  }
  function go(p) {
    close()
    setDrawer(false)
    navigate(p)
    setStage(stages(exam)[0])
    setSubject(null)
    setFilter('')
    if (p === 'Mock Tests') setKind('chapter')
  }
  function mocks(t) {
    go('Mock Tests')
    setKind(t)
  }
  function choose(name) {
    if (a && name !== exam) {
      open('active')
      return
    }
    go('Dashboard')
    update({ exam: name })
    setStage(stages(name)[0])
  }
  function mark(key) {
    update({
      completed: toggle(data.completed, key),
      days: data.completed.includes(key) ? data.days : addDay(data),
    })
  }
  const openSubject = (s, k) => {
    go('Subjects')
    setStage(k)
    setSubject(s)
  }
  function prepare(opts) {
    if (a) {
      open('active')
      return
    }
    if ((opts.kind === 'chapter' || opts.kind === 'subject') && !opts.number) {
      const previous = data.sessions.filter(
        (v) => v.exam === exam && v.kind === opts.kind && v.s === opts.s && v.topic === opts.topic,
      )
      opts = {
        ...opts,
        number: setNumbers(opts.s).find((n) => !previous.some((t) => t.number === n)) ?? 1,
      }
    }
    open(makeMock(exam, opts))
  }
  function start(m) {
    setNow(Date.now())
    update({ active: begin(m) })
    go('Test')
  }
  function submit(active) {
    const done = finish(active)
    setData((d) =>
      !d.active
        ? d
        : {
            ...d,
            sessions: [done, ...d.sessions],
            active: null,
            days: done.right + done.wrong ? addDay(d, done.end) : d.days,
          },
    )
    close()
    setDrawer(false)
    navigate('Results-' + done.end, true)
  }
  useEffect(() => {
    if (!a) return
    const tick = () => setNow(Date.now())
    tick()
    const interval = setInterval(tick, 500)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [!!a])
  useEffect(() => {
    if (!a || remaining(a, now) > 0) return
    const result = advanceClock(a, now)
    if (result.expired) submit(result.attempt)
    else update({ active: result.attempt })
  }, [a, now])
  useEffect(() => {
    document.title = page + ' · PrepPath'
    setDrawer(false)
  }, [page])
  const app = {
    ...useTheme(),
    user: account.user,
    change,
    saving,
    logout,
    err,
    data,
    exam,
    update,
    go,
    mocks,
    kind,
    filter,
    setFilter,
    stage,
    setStage,
    subject,
    setSubject,
    openSubject,
    mark,
    revise: (key, count) =>
      setData((old) => ({
        ...old,
        revisions: withRevision(old.revisions, key, count),
        days: count > (old.revisions[key] || 0) ? addDay(old) : old.days,
      })),
    dialog: open,
    close,
    choose,
    prepare,
    start,
    submit,
    resume: () => go('Test'),
    bookmark: (id) => update({ saved: toggle(data.saved, id) }),
    result: (r) => go('Results-' + r.end),
    retake: (r) => (a ? open('active') : open(retakeMock(r))),
  }
  if (page === 'Test')
    return (
      <>
        {err && <div className="error">{err}</div>}
        <Runner a={a} app={app} now={now} />
      </>
    )
  return (
    <div className="shell">
      {drawer && <button className="overlay" aria-label="Close menu" onClick={() => setDrawer(false)} />}
      <Sidebar app={app} page={page} drawer={drawer} hide={() => setDrawer(false)} />
      <div className="workspace">
        <header className="top">
          <div className="topInner">
            <div className="flex">
              <button
                aria-label="Open menu"
                className="iconbtn hamburger"
                onClick={() => setDrawer(true)}
              >
                <Menu />
              </button>
              <h1>{page}</h1>
            </div>
            <div className="topTools">
              <div className="date">
                <CalendarDays size={17} />
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
              <ThemeButton app={app} />
              <button
                className="iconbtn bell"
                aria-label="Notifications"
                onClick={() => {
                  open('notifications')
                  update({ read: true })
                }}
              >
                <Bell size={21} />
                {!data.read && <i />}
              </button>
              {!account.user && (
                <button
                  className="avatar"
                  aria-label="Profile settings"
                  onClick={() => open('settings')}
                >
                  <img src="/avatar.svg" alt="" />
                </button>
              )}
              <AccountButtons app={app} />
            </div>
          </div>
        </header>
        <main className="main">
          {err && <div className="error">{err}</div>}
          {page === 'Dashboard' ? (
            <Dashboard app={app} />
          ) : page === 'Syllabus' || page === 'Subjects' ? (
            <Subjects app={app} checklist={page === 'Syllabus'} />
          ) : page === 'Mock Tests' ? (
            <Mocks app={app} />
          ) : page === 'Revision' ? (
            <Revision app={app} />
          ) : page === 'My Progress' ? (
            <ProgressPage app={app} />
          ) : page === 'Saved Questions' ? (
            <Saved app={app} />
          ) : (
            <Results app={app} a={result} key={result.end} />
          )}
        </main>
      </div>
      {['signup', 'login'].includes(dialog) && <LoginModal app={app} mode={dialog} />}
      {dialog === 'password' && account.user && <PasswordModal app={app} />}
      {dialog === 'exam' && <ExamPicker app={app} />}
      {dialog === 'settings' && <SettingsForm app={app} />}
      {dialog === 'notifications' && (
        <Modal title="Notifications" onClose={close}>
          {a && (
            <button className="noticeItem" onClick={app.resume}>
              <Tile icon={Timer} color="orange" />
              <div>
                <strong>Test in progress</strong>
                <p>{a.title} · Resume your timed mock</p>
              </div>
            </button>
          )}
          <button className="noticeItem" onClick={() => go('Syllabus')}>
            <Tile icon={BookOpen} />
            <div>
              <strong>Your {exam} syllabus is ready</strong>
              <p>Check off completed chapters to update your progress.</p>
            </div>
          </button>
          <button className="noticeItem" onClick={() => mocks('paper')}>
            <Tile icon={ClipboardList} color="green" />
            <div>
              <strong>Previous papers available</strong>
              <p>Take a timed paper and review the answer key.</p>
            </div>
          </button>
        </Modal>
      )}
      {dialog === 'active' && (
        <Modal title="A mock is still running" onClose={close}>
          <p>Resume {a.title} or submit it before switching exams or starting another mock.</p>
          <div className="actions">
            <button className="btn white" onClick={close}>
              Cancel
            </button>
            <button className="btn" onClick={app.resume}>
              Resume test
            </button>
          </div>
        </Modal>
      )}
      {dialog && typeof dialog === 'object' && <ConfirmTest app={app} m={dialog} />}
    </div>
  )
}
function Sidebar({ app, page, drawer, hide }) {
  const { data, exam } = app,
    { today } = stats(data)
  return (
    <aside className={'sidebar' + (drawer ? ' shown' : '')}>
      <div className="between">
        <button className="brand" onClick={() => app.go('Dashboard')}>
          <img src="/logo.svg" width="40" alt="" />
          Prep<span>Path</span>
        </button>
        <button className="iconbtn hamburger" onClick={hide} aria-label="Close sidebar">
          <X />
        </button>
      </div>
      <button className="picker" onClick={() => app.dialog('exam')}>
        <GraduationCap size={21} className="accent" />
        <strong>{exam}</strong>
        <ChevronsUpDown size={16} />
      </button>
      <nav>
        <div className="menuLabel">Main menu</div>
        {nav.map(([text, Icon]) => (
          <button
            className={'navItem' + (page === text ? ' current' : '')}
            key={text}
            onClick={() => app.go(text)}
          >
            <Icon size={20} strokeWidth={1.85} />
            <span>{text}</span>
            {text === 'Saved Questions' && data.saved.length > 0 && <b>{data.saved.length}</b>}
          </button>
        ))}
      </nav>
      <div className="sidebarBottom">
        <button className="goal" onClick={() => app.dialog('settings')}>
          <div className="between">
            <div className="flex">
              <Target size={19} /> Daily goal
            </div>
            <Pencil size={14} />
          </div>
          <p>
            <b>{today}</b> / {data.goal} questions
          </p>
          <Bar value={(today / data.goal) * 100} />
        </button>
        <button className="navItem" onClick={() => app.dialog('settings')}>
          <Settings size={20} /> Settings
        </button>
      </div>
    </aside>
  )
}
function ExamPicker({ app }) {
  const [q, setQ] = useState('')
  const list = examNames.filter((n) => (n + ' ' + exams[n].name).toLowerCase().includes(q.toLowerCase()))
  return (
    <Modal title="Choose your exam" onClose={app.close}>
      <label className="search large">
        <Search size={18} />
        <input
          aria-label="Search exams"
          placeholder="Search SSC exams"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      <div className="examList">
        {list.map((e) => (
          <button key={e} className={app.exam === e ? 'chosen' : ''} onClick={() => app.choose(e)}>
            <div>
              <strong>{e}</strong>
              <p>{exams[e].name}</p>
            </div>
            {app.exam === e ? <Check size={20} /> : <ChevronRight size={17} />}
          </button>
        ))}
        {!list.length && <p>No exams match your search.</p>}
      </div>
    </Modal>
  )
}
function SettingsForm({ app }) {
  const { data } = app
  return (
    <Modal title="Settings" onClose={app.close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const info = new FormData(e.currentTarget)
          app.update({ name: info.get('name').trim() || 'Aspirant', goal: Number(info.get('goal')) })
          app.close()
        }}
      >
        <label className="field">
          Display name
          <input name="name" required maxLength={20} defaultValue={data.name} />
        </label>
        <label className="field">
          Daily question goal
          <input name="goal" type="number" required min="1" max="1000" defaultValue={data.goal} />
        </label>
        <label className="appearance">
          <span>Dark mode</span>
          <input type="checkbox" role="switch" checked={app.dark} onChange={app.toggleTheme} />
        </label>
        <AccountInfo app={app} />
        <div className="actions">
          <button type="button" className="btn white" onClick={app.close}>
            Cancel
          </button>
          <button className="btn">Save changes</button>
        </div>
      </form>
    </Modal>
  )
}
createRoot(document.getElementById('root')).render(<AccountShell>{App}</AccountShell>)
