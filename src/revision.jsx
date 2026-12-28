import React, { useState } from 'react'
import {
  ArrowRight,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  Files,
  Minus,
  Plus,
  RotateCcw,
  Search,
  GraduationCap,
  BookOpen,
} from 'lucide-react'
import { chapterGroups } from './curriculum.js'
import { subjects, exams, stages } from './syllabus.js'
import { topicKey, nameOf, revisionStats, practiceSummary, pool } from './engine.js'
import { Modal, Tile, Bar, SubjectTile, subjectStyles } from './ui.jsx'

export function StageTabs({ app }) {
  const options = stages(app.exam)
  return (
    options.length > 1 && (
      <div className="tabs small">
        {options.map((k) => (
          <button
            key={k}
            className={app.stage === k ? 'selected' : ''}
            aria-pressed={app.stage === k}
            onClick={() => {
              app.setStage(k)
              app.setSubject(null)
            }}
          >
            {k}
          </button>
        ))}
      </div>
    )
  )
}

// Syllabus and Revision share the same ordered groups, personal chapters and search.
export function ChapterGroups({ app, s, revision = false, children }) {
  const { data, exam, stage } = app
  const groups = chapterGroups(data, stage, s)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [collapsed, setCollapsed] = useState({})
  const query = search.trim().toLowerCase()
  const searching = query !== '' || filter !== 'all'
  const keyOf = (chapter) => topicKey(exam, stage, s, chapter.id)
  const studied = new Set(data.completed)
  const done = (chapter) => (revision ? !!data.revisions[keyOf(chapter)] : studied.has(keyOf(chapter)))
  const first = groups.find((g) => !g.chapters[0].subject)
  const visible = groups
    .map((group) => {
      const matches = group.chapters.filter((c) => {
        const text = (group.name + ' ' + c.name).toLowerCase()
        return text.includes(query) && (filter === 'all' || (filter === 'done') === done(c))
      })
      const open =
        searching || !(collapsed[group.name] ?? (group !== first && !group.chapters[0].subject))
      return { ...group, matches, open }
    })
    .filter((g) => g.matches.length)
  const allOpen = visible.every((g) => g.open)
  return (
    <div className="studyGroups">
      <div className="studyTools">
        <label className="search">
          <Search size={16} />
          <input
            value={search}
            type="search"
            aria-label="Search chapters"
            placeholder="Search chapters"
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <select aria-label="Chapter status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All chapters</option>
          <option value="todo">{revision ? 'Not revised' : 'Pending'}</option>
          <option value="done">{revision ? 'Revised' : 'Completed'}</option>
        </select>
        {searching ? (
          <button
            className="link"
            onClick={() => {
              setSearch('')
              setFilter('all')
            }}
          >
            Clear filters
          </button>
        ) : (
          groups.length > 1 && (
            <button
              className="link"
              onClick={() => setCollapsed(Object.fromEntries(groups.map((g) => [g.name, allOpen])))}
            >
              {allOpen ? 'Collapse all' : 'Expand all'}
            </button>
          )
        )}
      </div>
      {!visible.length && <p className="noChapters">No chapters match these filters.</p>}
      {visible.map(({ name, chapters, matches, open }) => {
        const count = chapters.filter(done).length
        const parents = revision
          ? []
          : [...new Set(matches.map((c) => c.parent))].filter((i) => i != null && pool(s, i).length)
        const header = (
          <>
            <strong>{name}</strong>
            {count === chapters.length && <CheckCheck size={17} className="finished" />}
            <span className="unitCount">
              {count} / {chapters.length}
            </span>
            {!searching && <ChevronDown size={17} className={open ? 'rotateUp' : ''} />}
          </>
        )
        return (
          <section className="studyUnit" key={name}>
            {searching ? (
              <div className="studyHeading">{header}</div>
            ) : (
              <button
                className="studyHeading"
                aria-expanded={open}
                onClick={() => setCollapsed({ ...collapsed, [name]: open })}
              >
                {header}
              </button>
            )}
            {open && (
              <>
                {matches.map((chapter) => {
                  const key = keyOf(chapter)
                  return <React.Fragment key={key}>{children(chapter, key)}</React.Fragment>
                })}
                {!!parents.length && (
                  <div className="unitPractice">
                    <span>Topic mocks</span>
                    {parents.map((topic) => (
                      <button
                        className="link"
                        key={topic}
                        onClick={() => app.prepare({ kind: 'chapter', s, topic })}
                      >
                        {subjects[s].topics[topic]} <ArrowRight size={14} />
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )
      })}
    </div>
  )
}

function RevisionRow({ app, chapter, chapterKey }) {
  const count = app.data.revisions[chapterKey] || 0
  const [reset, setReset] = useState(false)
  const change = (n) => app.revise(chapterKey, n)
  return (
    <div className={'revisionRow' + (count ? ' hasRevision' : '')}>
      <label>
        <input
          type="checkbox"
          checked={count > 0}
          aria-label={'Revised ' + chapter.name}
          onChange={() => (count > 1 ? setReset(true) : change(count ? 0 : 1))}
        />
        <span>
          {chapter.name}
          {chapter.subject && <small>Personal chapter</small>}
        </span>
      </label>
      <div className="stepCounter">
        <button
          disabled={!count}
          aria-label={'Decrease revisions for ' + chapter.name}
          onClick={() => change(count - 1)}
        >
          <Minus size={16} />
        </button>
        <output aria-label={'Revision count for ' + chapter.name}>{count}</output>
        <button aria-label={'Increase revisions for ' + chapter.name} onClick={() => change(count + 1)}>
          <Plus size={16} />
        </button>
      </div>
      {reset && (
        <Modal title="Reset revisions?" onClose={() => setReset(false)}>
          <p>
            Clear all {count} revisions for <strong>{chapter.name}</strong>? Use the minus button to
            remove just one.
          </p>
          <div className="actions">
            <button className="btn white" onClick={() => setReset(false)}>
              Cancel
            </button>
            <button
              className="btn removeChapter"
              onClick={() => {
                setReset(false)
                change(0)
              }}
            >
              Reset count
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function AttemptList({ app, kind, items, close }) {
  const title = kind === 'full' ? 'Full mocks' : 'Previous year papers'
  return (
    <Modal title={title} onClose={close}>
      <p>
        {app.exam} · All stages · {items.length} submitted {items.length === 1 ? 'attempt' : 'attempts'}
      </p>
      {items.length === 0 && <p className="noChapters">Your submitted tests will appear here.</p>}
      {items.map((a) => (
        <button key={a.end} className="historyRow revisionAttempt" onClick={() => app.result(a)}>
          <div className="grow">
            <strong>{a.title}</strong>
            <p>{new Date(a.end).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</p>
          </div>
          <b>
            {a.score}/{a.max}
          </b>
          <ChevronRight size={16} />
        </button>
      ))}
      <div className="actions">
        <button className="btn" onClick={() => app.mocks(kind)}>
          Browse {title.toLowerCase()} <ArrowRight size={16} />
        </button>
      </div>
    </Modal>
  )
}
export function Revision({ app }) {
  const { data, exam, stage } = app
  const list = exams[exam].stages[stage]
  const selected = list.includes(app.subject) ? app.subject : list[0]
  const totals = revisionStats(data, stage)
  const active = revisionStats(data, stage, selected)
  const { full, past, unique } = practiceSummary(data)
  const [history, setHistory] = useState(null)
  return (
    <>
      <div className="between wrap topIntro">
        <div>
          <h2>{exam} revision</h2>
          <p>Track each round of revision separately from your syllabus.</p>
        </div>
        <button className="btn outline" onClick={() => app.dialog('exam')}>
          <GraduationCap size={18} /> Change exam <ChevronDown size={15} />
        </button>
      </div>
      <StageTabs app={app} />
      <div className="metrics revisionMetrics">
        <div className="panel metric">
          <Tile icon={BookOpen} color="purple" size={23} />
          <div>
            <b>
              {totals.done}
              <small> / {totals.total}</small>
            </b>
            <span>Chapters revised</span>
            <small>
              {stage} · {totals.pct}%
            </small>
          </div>
        </div>
        <div className="panel metric">
          <Tile icon={RotateCcw} color="green" size={23} />
          <div>
            <b>{totals.rounds}</b>
            <span>Total revisions</span>
            <small>{stage}</small>
          </div>
        </div>
        <button className="panel metric" onClick={() => setHistory('full')}>
          <Tile icon={ClipboardCheck} color="blue" size={23} />
          <div>
            <b>{full.length}</b>
            <span>
              Full mocks <ChevronRight size={13} />
            </span>
            <small>All stages</small>
          </div>
        </button>
        <button className="panel metric" onClick={() => setHistory('paper')}>
          <Tile icon={Files} color="orange" size={23} />
          <div>
            <b>{past.length}</b>
            <span>
              PYP attempts <ChevronRight size={13} />
            </span>
            <small>All stages · {unique} unique</small>
          </div>
        </button>
      </div>
      <div className="revisionBoard">
        <section className="panel revisionSubjects">
          <h2>Subjects</h2>
          <div className="subjectChoices">
            {list.map((s) => {
              const p = revisionStats(data, stage, s)
              return (
                <button
                  key={s}
                  className="subjectChoice"
                  aria-pressed={s === selected}
                  onClick={() => app.setSubject(s)}
                >
                  <SubjectTile s={s} />
                  <div className="grow">
                    <strong>{nameOf(s)}</strong>
                    <Bar value={p.pct} color={subjectStyles[s]?.[1]} />
                    <span>
                      {p.done} of {p.total} revised
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
          <select
            value={selected}
            aria-label="Revision subject"
            onChange={(e) => app.setSubject(e.target.value)}
          >
            {list.map((s) => (
              <option key={s} value={s}>
                {nameOf(s)}
              </option>
            ))}
          </select>
        </section>
        <section className="panel revisionList">
          <div className="between">
            <h2>{nameOf(selected)}</h2>
            <strong className="accent">
              {active.done} / {active.total}
            </strong>
          </div>
          <p>Tick a chapter for your first revision. Use + or − to adjust the count.</p>
          <ChapterGroups app={app} s={selected} revision key={JSON.stringify([exam, stage, selected])}>
            {(chapter, key) => <RevisionRow chapter={chapter} chapterKey={key} app={app} />}
          </ChapterGroups>
        </section>
      </div>
      {history && (
        <AttemptList
          app={app}
          kind={history}
          items={history === 'full' ? full : past}
          close={() => setHistory(null)}
        />
      )}
    </>
  )
}
