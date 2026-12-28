import React, { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ChevronRight,
  ChevronDown,
  Check,
  Target,
  Flame,
  Play,
  GraduationCap,
  ExternalLink,
  History,
  Timer,
  Search,
  ScrollText,
  Pencil,
  Trash2,
  Plus,
} from 'lucide-react'
import {
  subjects,
  exams,
  stages,
  allSubjects,
  cglNotice,
  topicNotes,
  stageNotes,
  short,
} from './syllabus.js'
import {
  bank,
  papers,
  progress,
  percent,
  nameOf,
  stats,
  topicKey,
  chapterList,
  withRevision,
  pool,
  makeMock,
  setNumbers,
  label,
  outcome,
} from './engine.js'
import {
  types,
  Tile,
  SubjectTile,
  Bar,
  SubjectLine,
  subjectStyles,
  Start,
  Empty,
  Recent,
  Modal,
} from './ui.jsx'
import { AnswerCard } from './test.jsx'
import { StageTabs, ChapterGroups } from './revision.jsx'
import { studyGroups } from './curriculum.js'
function Stats({ app }) {
  const { sessions, attempted, accuracy, streak, pct } = stats(app.data)
  return (
    <div className="metrics">
      {[
        [BookOpen, 'purple', pct + '%', 'Syllabus covered', 'Syllabus'],
        [ClipboardCheck, 'blue', sessions.length, 'Mocks taken', 'My Progress'],
        [Target, 'green', accuracy + '%', 'Accuracy', 'My Progress'],
        [Flame, 'orange', streak + (streak === 1 ? ' day' : ' days'), 'Study streak', 'My Progress'],
      ].map(([icon, color, val, title, dest]) => (
        <button className="metric panel" key={title} onClick={() => app.go(dest)}>
          <Tile icon={icon} color={color} size={24} />
          <div>
            <b>{val}</b>
            <span>{title}</span>
          </div>
        </button>
      ))}
    </div>
  )
}
export function Dashboard({ app }) {
  const { data: d, exam } = app,
    stage = stages(exam)[0],
    active = d.active
  const list = exams[exam].stages[stage]
  return (
    <>
      <section className="hero">
        <div className="heroCopy">
          <h1>
            {d.days.length ? 'Welcome back' : 'Hello'}, {d.name}! <span className="wave">👋</span>
          </h1>
          <p>
            {active
              ? 'Your mock is in progress. The timer is still running.'
              : 'Every question brings you closer to your goal.'}
          </p>
          <div className="flex heroActions">
            <button className="btn" onClick={() => (active ? app.resume() : app.go('Mock Tests'))}>
              <Play size={16} fill="currentColor" strokeWidth={1.7} />
              {active ? 'Resume test' : 'Start mock test'}
            </button>
            <button className="btn white" onClick={() => app.go('Syllabus')}>
              View syllabus <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
      <Stats app={app} />
      <div className="twoPanels">
        <section className="panel progressList">
          <div className="between panelTitle">
            <h2>Subject progress</h2>
            <button className="link" onClick={() => app.go('Subjects')}>
              View all <ArrowRight size={15} />
            </button>
          </div>
          {list.slice(0, 4).map((s) => (
            <SubjectLine key={s} {...{ app, s, stage }} />
          ))}
        </section>
        <section className="panel quick">
          <div className="between panelTitle">
            <h2>Quick practice</h2>
            <button className="link" onClick={() => app.go('Mock Tests')}>
              All tests <ArrowRight size={15} />
            </button>
          </div>
          {types.map((t) => (
            <button className="practiceLine" key={t.id} onClick={() => app.mocks(t.id)}>
              <Tile icon={t.icon} color={t.color} />
              <div className="grow">
                <strong>{t.name}</strong>
                <p>{t.desc}</p>
              </div>
              <ChevronRight className="faint" size={18} />
            </button>
          ))}
        </section>
      </div>
      <Recent app={app} limit={3} />
    </>
  )
}
export function Subjects({ app, checklist }) {
  const { exam, stage, data, subject } = app,
    config = exams[exam]
  const lists = config.stages[stage]
  const prog = progress(data, stage)
  return (
    <>
      <div className="between wrap topIntro">
        <div>
          <h2>
            {exam} {checklist ? 'syllabus' : 'subjects'}
          </h2>
          <p>{config.name}</p>
        </div>
        <button className="btn outline" onClick={() => app.dialog('exam')}>
          <GraduationCap size={18} /> Change exam <ChevronDown size={15} />
        </button>
      </div>
      <StageTabs app={app} />
      {checklist ? (
        <>
          <div className="panel summary">
            <div className="between">
              <strong>
                {stage} · {prog.done} of {prog.total} chapters
              </strong>
              <strong className="accent">{prog.pct}%</strong>
            </div>
            <Bar value={prog.pct} />
            <p>
              {stageNotes[exam]?.[stages(exam).indexOf(stage)] ||
                'Mark a chapter complete as you finish studying it.'}
            </p>
            <div className="flex">
              <a
                className="link"
                target="_blank"
                rel="noreferrer"
                href={
                  exam === 'Delhi Police' && ['Driver', 'Head Constable', 'AWO/TPO'].includes(stage)
                    ? 'https://www.careerpower.in/delhi-police-' +
                      (stage === 'Driver' ? 'driver' : 'head-constable') +
                      '-syllabus.html'
                    : config.source
                }
              >
                Syllabus reference <ExternalLink size={14} />
              </a>
              {exam === 'SSC CGL' && (
                <a className="link" target="_blank" rel="noreferrer" href={cglNotice + '#page=25'}>
                  SSC notice · 2026 <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
          <div className="stack">
            {lists.map((s) => (
              <div className={'panel accordion' + (subject === s ? ' open' : '')} key={s}>
                <button
                  className="accordionTitle"
                  aria-expanded={subject === s}
                  onClick={() => app.setSubject(subject === s ? null : s)}
                >
                  <SubjectTile s={s} />
                  <div className="grow">
                    <strong>{nameOf(s)}</strong>
                    <p>
                      {progress(data, stage, s).done} / {progress(data, stage, s).total} chapters
                    </p>
                  </div>
                  <ChevronDown size={20} />
                </button>
                {subject === s && <Topics app={app} s={s} />}
              </div>
            ))}
          </div>
        </>
      ) : subject ? (
        <section className="panel">
          <button className="link back" onClick={() => app.setSubject(null)}>
            ← All subjects
          </button>
          <div className="between wrap">
            <div className="flex">
              <SubjectTile s={subject} />
              <h2>{nameOf(subject)}</h2>
            </div>
            {pool(subject).length > 0 && (
              <Start app={app} kind="subject" extra={{ s: subject }}>
                Subject mock <Play size={15} />
              </Start>
            )}
          </div>
          <Topics app={app} s={subject} />
        </section>
      ) : (
        <div className="gridCards">
          {lists.map((s) => {
            const p = progress(data, stage, s)
            return (
              <button className="panel subjectCard" key={s} onClick={() => app.openSubject(s, stage)}>
                <div className="between">
                  <SubjectTile s={s} />
                  <ChevronRight className="faint" size={20} />
                </div>
                <h3>{nameOf(s)}</h3>
                <p>
                  {(studyGroups[s]?.map((g) => g.name) ?? subjects[s].topics).slice(0, 3).join(', ')}
                  {(studyGroups[s] ?? subjects[s].topics).length > 3 ? '…' : ''}
                </p>
                <div className="between">
                  <span>
                    {p.done} of {p.total} chapters
                  </span>
                  <strong>{p.pct}%</strong>
                </div>
                <Bar color={subjectStyles[s]?.[1]} value={p.pct} />
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
function Topics({ app, s }) {
  const { data, stage, exam } = app
  const [edit, setEdit] = useState(null)
  const chapters = chapterList(data, stage, s)
  return (
    <div className="topics">
      <div className="chapterIntro">
        <span>
          {s === 'q'
            ? 'Maths study order · Parmar Toppers Batch + extra practice topics'
            : 'Personalize your checklist'}
        </span>
        <button className="link" onClick={() => setEdit({})}>
          <Plus size={17} />
          Add chapter
        </button>
      </div>
      {edit && (
        <ChapterDialog app={app} s={s} chapters={chapters} edit={edit} close={() => setEdit(null)} />
      )}
      <ChapterGroups app={app} s={s} key={JSON.stringify([exam, stage, s, chapters.length])}>
        {({ name: t, id: i, subject: personal }, key) => {
          const complete = data.completed.includes(key)
          return (
            <div key={key} className="topic">
              <label>
                <input type="checkbox" checked={complete} onChange={() => app.mark(key)} />
                <span>
                  <strong>{t}</strong>
                  {personal ? (
                    <p className="personalTag">Personal chapter</p>
                  ) : (
                    !studyGroups[s] && topicNotes[t] && <p>{topicNotes[t]}</p>
                  )}
                </span>
              </label>
              {personal && (
                <div className="chapterActions">
                  <button
                    className="iconbtn"
                    aria-label={'Rename ' + t}
                    title="Rename chapter"
                    onClick={() => setEdit({ id: i, name: t })}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="iconbtn"
                    aria-label={'Remove ' + t}
                    title="Remove chapter"
                    onClick={() => setEdit({ id: i, name: t, remove: true })}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          )
        }}
      </ChapterGroups>
    </div>
  )
}
function ChapterDialog({ app, s, chapters, edit, close }) {
  const { exam, stage, data } = app
  const [name, setName] = useState(edit.name || '')
  const [error, setError] = useState('')
  const title = edit.remove ? 'Remove chapter?' : edit.id ? 'Rename chapter' : 'Add chapter'
  const list = data.customChapters
  function save(e) {
    e.preventDefault()
    if (edit.remove) {
      const key = topicKey(exam, stage, s, edit.id)
      app.update({
        customChapters: list.filter((t) => t.id !== edit.id),
        completed: data.completed.filter((k) => k !== key),
        revisions: withRevision(data.revisions, key, 0),
      })
    } else {
      const cleaned = name.trim().replace(/\s+/g, ' ')
      if (!cleaned) return setError('Enter a chapter name.')
      if (chapters.some((t) => t.id !== edit.id && t.name.toLowerCase() === cleaned.toLowerCase()))
        return setError('This chapter already exists in this subject.')
      const next = edit.id
        ? list.map((t) => (t.id === edit.id ? { ...t, name: cleaned } : t))
        : [
            ...list,
            {
              exam,
              stage,
              subject: s,
              name: cleaned,
              id:
                'custom-' +
                Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) =>
                  x.toString(16).padStart(2, '0'),
                ).join(''),
            },
          ]
      app.update({ customChapters: next })
    }
    close()
  }
  return (
    <Modal title={title} onClose={close}>
      <form onSubmit={save} className="chapterForm">
        <p>
          {exam} · {stage} · {nameOf(s)}
        </p>
        {edit.remove ? (
          <p>
            Remove <strong>{edit.name}</strong> and its completion and revision history?
          </p>
        ) : (
          <>
            <label className="field">
              Chapter name
              <input
                value={name}
                maxLength={100}
                placeholder="Enter chapter name"
                onChange={(e) => {
                  setName(e.target.value)
                  setError('')
                }}
              />
            </label>
            <p>
              Personal chapters appear in Syllabus and Revision. They don’t include practice questions.
            </p>
            {error && (
              <p role="alert" className="red">
                {error}
              </p>
            )}
          </>
        )}
        <div className="actions">
          <button type="button" className="btn white" onClick={close}>
            Cancel
          </button>
          <button type="submit" className={'btn' + (edit.remove ? ' removeChapter' : '')}>
            {edit.remove ? 'Remove chapter' : edit.id ? 'Save changes' : 'Add chapter'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
export function Mocks({ app }) {
  const { exam, kind, filter, setFilter, data } = app
  const [search, setSearch] = useState('')
  const opts = allSubjects(exam).filter((s) => pool(s).length)
  const [year, setYear] = useState('')
  const [tier, setTier] = useState('')
  const [similar, setSimilar] = useState(false)
  const showTier = exam === 'SSC CGL' && (kind === 'full' || (kind === 'paper' && !similar))
  const archive = Object.entries(papers)
    .filter(([, p]) => p.exam === exam && p.full)
    .sort(
      ([, a], [, b]) =>
        Date.parse(b.title.split(' · ')[0]) - Date.parse(a.title.split(' · ')[0]) ||
        a.title.localeCompare(b.title),
    )
  const cycle = (p) => String(p.cycle || p.title.match(/20\d\d/)?.[0])
  const byType = archive.filter(([, p]) => !!p.similar === similar)
  const years = [...new Set(byType.map(([, p]) => cycle(p)))].sort().reverse()
  const filterList = byType.filter(([, p]) => !year || year === cycle(p))
  const cfg = exams[exam]
  const type = types.find((t) => t.id === kind)
  const list =
    kind === 'full'
      ? [1, 2, 3]
          .map((number) => ({ number, branch: data.branch }))
          .concat(exam === 'SSC CGL' ? [{ number: 1, tier2: true }] : [])
      : kind === 'paper'
        ? filterList.map(([pid]) => ({ pid }))
        : kind === 'subject'
          ? opts.map((s) => ({ s }))
          : opts
              .filter((s) => s === (filter || opts[0]))
              .flatMap((s) =>
                subjects[s].topics
                  .map((_, i) => ({ s, topic: i }))
                  .filter((p) => pool(p.s, p.topic).length),
              )
  const filtered = list
    .map((o) => ({ o, m: makeMock(exam, { kind, ...o }) }))
    .filter(({ m }) => !showTier || !tier || (m.tier2 ? '2' : '1') === tier)
    .filter(({ m }) => m.title.toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <>
      {data.active && (
        <div className="panel summary between">
          <div>
            <strong>{data.active.title}</strong>
            <p>In progress · Timer running</p>
          </div>
          <button className="btn" onClick={app.resume}>
            Resume
          </button>
        </div>
      )}
      <div className="between wrap topIntro">
        <div>
          <h2>{exam} practice</h2>
          <p>{cfg.name}</p>
        </div>
        <button className="btn outline" onClick={() => app.go('My Progress')}>
          <History size={17} />
          Test history
        </button>
      </div>
      <div className="typeTabs">
        {types.map((t) => (
          <button
            key={t.id}
            className={'panel' + (kind === t.id ? ' selected' : '')}
            onClick={() => {
              setYear('')
              setTier('')
              setSimilar(false)
              app.mocks(t.id)
              setSearch('')
            }}
          >
            <Tile icon={t.icon} color={t.color} size={21} />
            {t.name}
          </button>
        ))}
      </div>
      <section className="panel mockPanel">
        <div className="between wrap">
          <h2>
            {kind === 'paper' && similar ? 'Similar papers' : type.name}{' '}
            <span className="countPill">
              {kind === 'paper' || kind === 'full'
                ? filtered.length
                : list.reduce((n, o) => n + (o.s ? setNumbers(o.s).length : 1), 0)}
            </span>
          </h2>
          <div className="filters">
            {kind === 'paper' && (
              <>
                {archive.some(([, p]) => p.similar) && (
                  <select
                    aria-label="Paper type"
                    value={similar ? 'similar' : 'past'}
                    onChange={(e) => {
                      setSimilar(e.target.value === 'similar')
                      setYear('')
                      setTier('')
                      setSearch('')
                    }}
                  >
                    <option value="past">Past papers</option>
                    <option value="similar">Similar papers</option>
                  </select>
                )}
                <select aria-label="Exam year" value={year} onChange={(e) => setYear(e.target.value)}>
                  <option value="">All years</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </>
            )}
            {showTier && (
              <select aria-label="Exam tier" value={tier} onChange={(e) => setTier(e.target.value)}>
                <option value="">All tiers</option>
                <option value="1">Tier I</option>
                <option value="2">Tier II</option>
              </select>
            )}
            {kind === 'chapter' && (
              <select
                aria-label="Subject"
                value={filter || opts[0]}
                onChange={(e) => {
                  setFilter(e.target.value)
                  setSearch('')
                }}
              >
                {opts.map((s) => (
                  <option value={s} key={s}>
                    {nameOf(s)}
                  </option>
                ))}
              </select>
            )}
            {kind === 'full' && exam === 'SSC JE' && (
              <select
                value={data.branch}
                aria-label="Engineering branch"
                onChange={(e) => app.update({ branch: e.target.value })}
              >
                {['civil', 'electrical', 'mechanical'].map((s) => (
                  <option key={s} value={s}>
                    {nameOf(s)}
                  </option>
                ))}
              </select>
            )}
            {kind !== 'full' && (
              <label className="search">
                <Search size={17} />
                <input
                  aria-label="Search tests"
                  placeholder="Search tests"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            )}
          </div>
        </div>
        <p className="hint">
          {kind === 'paper'
            ? similar
              ? 'Adda247 practice sets based on the 2025 shifts. Questions may differ from the actual exam.'
              : exam === 'SSC CGL'
                ? 'Year filters use the exam cycle. Paper titles show the sitting date. The 2025 Tier II exam took place in January 2026.'
                : 'Timed papers with answer keys. Open a source PDF from your review after submission.'
            : kind === 'full'
              ? exam === 'SSC CGL'
                ? 'Practice sets use previous SSC questions and sectional timing. Tier II covers the objective sections of Paper I.'
                : 'Full practice sets assembled from previous SSC questions. Sets may share questions.'
              : (kind === 'subject' ? 'Sectional practice' : 'Chapter practice') +
                ' · 25 questions per mock. Sets combine SSC previous year questions (PYQs) and original practice where needed.'}
        </p>
        {filtered.map(({ m, o }, i) => {
          const past = data.sessions.find(
            (a) => a.exam === exam && a.title === m.title && a.kind === kind,
          )
          if (o.s)
            return (
              <div className="testLine setLine" key={m.title}>
                <SubjectTile s={o.s} />
                <div className="grow">
                  <strong>{o.topic == null ? nameOf(o.s) : subjects[o.s].topics[o.topic]}</strong>
                  <p>
                    25 questions <em>·</em> {25 * m.plus} marks <em>·</em> {m.time} min
                  </p>
                </div>
                <div className="setButtons">
                  {setNumbers(o.s).map((number) => {
                    const attempt = data.sessions.find(
                      (a) =>
                        a.exam === exam &&
                        a.kind === kind &&
                        a.s === o.s &&
                        a.topic === o.topic &&
                        a.number === number &&
                        a.ids.length === 25,
                    )
                    return (
                      <button
                        className={'btn outline' + (attempt ? ' taken' : '')}
                        key={number}
                        onClick={() => app.prepare({ kind, ...o, number })}
                      >
                        {attempt && <Check size={13} />} Mock {number}
                        {attempt && (
                          <small>
                            {attempt.score}/{attempt.max}
                          </small>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          return (
            <div className="testLine" key={m.title}>
              <Tile icon={kind === 'paper' ? ScrollText : ClipboardCheck} color={type.color} />
              <div className="grow">
                <div className="flex wrap">
                  <strong>{m.title}</strong>

                  {past && (
                    <span className="tag finished">
                      Last score {past.score}/{past.max}
                    </span>
                  )}
                </div>
                <p>
                  {kind === 'paper' && exam === 'SSC CGL' && !m.tier2 && (
                    <>
                      Tier I <em>·</em>{' '}
                    </>
                  )}
                  {m.ids.length} questions <em>·</em> {m.ids.length * m.plus} marks <em>·</em> {m.time}{' '}
                  min{m.timed && m.sections.length > 1 ? ' · Timed sections' : ''}
                </p>
              </div>
              <Start app={app} kind={kind} extra={o} outline>
                {past ? 'Retake' : 'Start'} <ArrowRight size={15} />
              </Start>
            </div>
          )
        })}
        {!filtered.length && (
          <Empty
            icon={Search}
            title="No matching tests"
            desc={
              showTier
                ? 'Try another exam cycle or tier.'
                : 'Try a different search or select another subject.'
            }
          />
        )}
      </section>
    </>
  )
}
export function ProgressPage({ app }) {
  const { attempted, right, sessions, streak } = stats(app.data)
  const subjects = allSubjects(app.exam).filter((s) => pool(s).length)
  return (
    <>
      <Stats app={app} />
      {sessions.length > 0 && <Trends app={app} sessions={sessions} />}
      <div className="twoPanels">
        <section className="panel">
          <h2>Accuracy by subject</h2>
          <p className="hint">
            {right} correct across {attempted} answered questions
          </p>
          {subjects.map((s) => {
            const answers = sessions
              .flatMap((a) => a.ids.map((id, i) => (bank[id].subject === s ? outcome(a, i) : 'Skipped')))
              .filter((r) => r !== 'Skipped')
            const pct = percent(answers.filter((r) => r === 'Correct').length, answers.length)
            return (
              <div className="accuracy" key={s}>
                <div className="between">
                  <strong>{label(s)}</strong>
                  <span>{answers.length ? pct + '%' : '—'}</span>
                </div>
                <Bar color={subjectStyles[s]?.[1]} value={pct} />
              </div>
            )
          })}
        </section>
        <section className="panel">
          <h2>Study streak</h2>
          <p className="hint">
            {streak} consecutive {streak === 1 ? 'day' : 'days'} across all exams
          </p>
          <div className="week">
            {Array.from({ length: 7 }, (_, i) => {
              let d = new Date()
              d.setDate(d.getDate() - 6 + i)
              let on = app.data.days.includes(d.toLocaleDateString('sv-SE'))
              return (
                <div key={i}>
                  {d.toLocaleDateString('en-IN', { weekday: 'short' })}
                  <b className={on ? 'on' : ''}>{on ? <Check size={16} /> : d.getDate()}</b>
                </div>
              )
            })}
          </div>
          <p className="note">
            Complete a chapter or submit a test with at least one answer to keep your streak going.
          </p>
          <button className="link" onClick={() => app.go('Mock Tests')}>
            Practise now <ArrowRight size={16} />
          </button>
        </section>
      </div>
      <Recent app={app} />
    </>
  )
}
export function Saved({ app }) {
  return app.data.saved.length ? (
    <>
      <div className="topIntro">
        <h2>{app.data.saved.length} saved questions</h2>
        <p>Bookmarks from all your exams</p>
      </div>
      {app.data.saved.map((id, i) => (
        <AnswerCard key={id} app={app} id={id} index={i} />
      ))}
    </>
  ) : (
    <section className="panel">
      <Empty
        title="No saved questions yet"
        desc="Use the bookmark on a question during a mock or review to save it here."
      >
        <button className="btn" onClick={() => app.go('Mock Tests')}>
          Explore tests <ArrowRight size={16} />
        </button>
      </Empty>
    </section>
  )
}

function Trends({ app, sessions }) {
  const [type, setType] = useState('')
  const [metric, setMetric] = useState('accuracy')
  const recent = sessions
    .filter((a) => !type || a.kind === type)
    .slice(0, 8)
    .reverse()
  const selected = recent.map((a) => ({
    a,
    pct: metric === 'accuracy' ? a.accuracy : percent(a.right + a.wrong, a.ids.length),
  }))
  return (
    <section className="panel trend">
      <div className="between wrap">
        <div>
          <h2>Mock analysis</h2>
          <p>
            Last {recent.length} {recent.length === 1 ? 'attempt' : 'attempts'} · Select a bar to review
            that test.
          </p>
        </div>
        <div className="filters">
          <select aria-label="Trend metric" value={metric} onChange={(e) => setMetric(e.target.value)}>
            <option value="accuracy">Accuracy</option>
            <option value="coverage">Attempt rate</option>
          </select>
          <select aria-label="Mock category" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All tests</option>
            {types
              .filter((t) => sessions.some((a) => a.kind === t.id))
              .map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
          </select>
        </div>
      </div>
      <div className="chartWrap">
        <div className="trendTicks">
          <span>100%</span>
          <span>50%</span>
          <span>0%</span>
        </div>
        <div className="trendBars">
          {selected.map(({ a, pct }) => (
            <button
              key={a.end}
              title={a.title + ' · ' + pct + '%'}
              onClick={() => app.result(a)}
              aria-label={'Review ' + a.title + ' ' + pct + '%'}
            >
              <div className="chartColumn" style={{ height: Math.max(1, pct) + '%' }}>
                <strong>{pct}%</strong>
              </div>
              <small>
                {new Date(a.end).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
              </small>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
