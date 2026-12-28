import { ThemeButton } from './theme.jsx'
import { usePaper } from './archive.js'
import { subjects } from './syllabus.js'
import React, { useState, useEffect } from 'react'
import {
  Play,
  Flag,
  ArrowRight,
  ArrowLeft,
  Bookmark,
  Check,
  X,
  Timer,
  Files,
  Info,
  LockKeyhole,
  ExternalLink,
  LayoutGrid,
  LogOut,
  RotateCcw,
} from 'lucide-react'
import {
  bank,
  questionState,
  analyse,
  recordTime,
  papers,
  label,
  outcome,
  remaining,
  nextSection,
  timeText,
  deduction,
} from './engine.js'
import { Modal, Content, typeName, Empty } from './ui.jsx'
export function ConfirmTest({ app, m }) {
  const { ready, error, retry } = usePaper(m.pid)
  const mts = m.exam === 'SSC MTS',
    first = mts && m.ids.every((id) => deduction(m, id) === 0)
  return (
    <Modal title="Test instructions" onClose={app.close}>
      <p className="eyebrow">
        {m.exam} · {m.stage}
      </p>
      <h2>{m.title}</h2>
      <div className="testStats">
        {[
          [m.ids.length, 'Questions'],
          [m.ids.length * m.plus, 'Marks'],
          [m.time + ' min', 'Duration'],
        ].map(([v, t]) => (
          <div key={t}>
            <b>{v}</b>
            {t}
          </div>
        ))}
      </div>
      <div className="scoreRules">
        <span>+{m.plus} correct</span>
        <span>{first ? '0' : '−' + m.minus} incorrect</span>
        <span>0 skipped</span>
      </div>
      <ul className="instructions">
        {mts && <li>There is no penalty for wrong answers in Session I (maths and reasoning).</li>}
        {m.timed && m.sections.length > 1 ? (
          <>
            <li>
              Practice timers · {m.sections.map((s) => s.name + ' ' + s.minutes + ' min').join(' · ')}
            </li>
            <li>
              Sections lock when time runs out or you finish early. Unused time expires. Historical
              papers use the same practice rules even when the original exam allowed switching.
            </li>
          </>
        ) : (
          <li>Move freely between questions until you submit or the timer runs out.</li>
        )}
        {m.tier2 && m.sections.length === 5 && (
          <li>The practice score includes the qualifying computer section. DEST is separate.</li>
        )}
        <li>Answers save automatically. The clock keeps running if you leave or refresh.</li>
        <li>Review your score and every correct answer after submission.</li>
      </ul>
      <p className="note">
        {m.kind === 'paper'
          ? papers[m.pid].similar
            ? 'Reconstructed practice paper from Adda247. The questions may differ from the actual shift.'
            : 'Scored from the archived paper’s published key. SSC may have revised provisional answers.'
          : m.pyqs == null
            ? 'Answer keys are included in the review.'
            : m.pyqs +
              ' SSC PYQs' +
              (m.pyqs < m.ids.length
                ? ' · ' + (m.ids.length - m.pyqs) + ' original practice questions'
                : '') +
              '. Review the sources and answers after submission.'}
      </p>
      <div className="actions">
        <button className="btn white" onClick={app.close}>
          Cancel
        </button>
        {error ? (
          <button className="btn" onClick={retry}>
            Retry download
          </button>
        ) : (
          <button className="btn" disabled={!ready} onClick={() => app.start(m)}>
            <Play size={15} fill="currentColor" />
            {ready ? 'Start test' : 'Loading paper…'}
          </button>
        )}
      </div>
    </Modal>
  )
}
function Save({ app, id }) {
  const saved = app.data.saved.includes(id)
  return (
    <button
      className={'iconbtn' + (saved ? ' accent' : '')}
      title={saved ? 'Remove bookmark' : 'Save question'}
      aria-label={saved ? 'Remove bookmark' : 'Save question'}
      aria-pressed={saved}
      onClick={() => app.bookmark(id)}
    >
      <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}
const letter = (i) => 'ABCD'[i]
const states = [
  ['fresh', 'Not visited'],
  ['blank', 'Not answered'],
  ['answered', 'Answered'],
  ['marked', 'Marked for review'],
  ['both', 'Answered & marked for review'],
]
export function Runner({ app, a, now }) {
  const [modal, setModal] = useState('')
  const [palette, setPalette] = useState(false)
  const [size, setSize] = useState(0)
  const pane = React.useRef(null)
  const tabs = React.useRef(null)
  const grid = React.useRef(null)
  const i = a.index,
    id = a.ids[i],
    q = bank[id]
  const sectionIndex = a.timed ? a.section : a.sections.findIndex((s) => s.from <= i && i <= s.to)
  const section = a.sections[sectionIndex]
  const lo = a.timed ? section.from : 0,
    hi = a.timed ? section.to : a.ids.length - 1
  const seconds = remaining(a, now)
  const more = a.timed && a.section < a.sections.length - 1
  const flag = a.flags.includes(i)
  const answered = Object.keys(a.answers).length
  const ms = (a.durations?.[i] || 0) + Math.max(0, now - (a.viewingSince ?? now))
  const numbers = Array.from({ length: hi - lo + 1 }, (_, j) => j + lo)
  const status = numbers.map((j) => questionState(a, j))
  const penalty = deduction(a, id)
  const toggleFlag = flag ? a.flags.filter((j) => j !== i) : [...a.flags, i]
  function update(patch) {
    if (remaining(a) > 0) app.update({ active: { ...a, ...patch } })
  }
  function jump(index, patch = {}) {
    if (index < lo || index > hi) return
    update({ ...recordTime(a), ...patch, index })
    setPalette(false)
    setModal('')
  }
  function forward(mark = false) {
    const patch = mark && !flag ? { flags: [...a.flags, i] } : {}
    if (i < hi) jump(i + 1, patch)
    else {
      update(patch)
      setModal(more ? 'section' : 'submit')
    }
  }
  function clear() {
    const answers = { ...a.answers }
    delete answers[i]
    update({ answers })
  }
  useEffect(() => {
    if (pane.current) pane.current.scrollTop = 0
  }, [i])
  useEffect(() => {
    grid.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  }, [i, palette])
  useEffect(() => {
    setPalette(false)
    setModal('')
    tabs.current
      ?.querySelector('[aria-current]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [sectionIndex])
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setPalette(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  return (
    <div className="cbt">
      <header className="cbtHeader">
        <div className="cbtBrand">
          <img src="/logo.svg" alt="" width="30" />
          PrepPath
        </div>
        <div className="cbtName">
          <strong>
            {a.exam} · {a.stage}
          </strong>
          <span>{a.title}</span>
        </div>
        <div className="cbtLinks">
          <button onClick={() => setModal('paper')} title="Question paper" aria-label="Question paper">
            <Files size={17} />
            <span>Question paper</span>
          </button>
          <button onClick={() => setModal('help')} title="Instructions" aria-label="Instructions">
            <Info size={18} />
            <span>Instructions</span>
          </button>
          <ThemeButton app={app} />
          <button aria-label="Leave test" title="Leave test" onClick={() => setModal('exit')}>
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <main className="cbtBody">
        <section className="questionPanel">
          <div className="cbtStrip">
            <strong>Sections</strong>
            <div className={'cbtTimer' + (seconds <= 60 ? ' urgent' : '')} role="timer">
              <Timer size={18} />
              {a.timed ? 'Section time left' : 'Time left'} <b>{timeText(seconds)}</b>
            </div>
            <button className="cbtMenu" onClick={() => setPalette(true)} aria-expanded={palette}>
              <LayoutGrid size={16} />
              Questions
            </button>
          </div>
          <div className="cbtTabs" aria-label="Exam sections" ref={tabs}>
            {a.sections.map((s, k) => {
              const locked = a.timed && sectionIndex !== k
              return (
                <button
                  key={k}
                  disabled={locked}
                  aria-current={sectionIndex === k ? 'step' : undefined}
                  title={
                    locked
                      ? k < sectionIndex
                        ? 'Section closed'
                        : 'Available after the current section'
                      : s.name
                  }
                  onClick={() => jump(s.from)}
                >
                  {locked && <LockKeyhole size={13} />}
                  {s.name}
                </button>
              )
            })}
          </div>
          <div className="cbtMeta">
            <strong aria-live="polite">Question No. {i + 1}</strong>
            <span className="cbtMarks">
              <span>Marks</span> <b>+{a.plus}</b> <b>{penalty ? '−' + penalty : '0'}</b>
            </span>
            <span className="cbtElapsed" title="Time on this question">
              <Timer size={14} />
              {timeText(Math.floor(ms / 1000))}
            </span>
            <div className="cbtSizes">
              <button
                aria-label="Decrease question size"
                disabled={size <= -1}
                onClick={() => setSize(size - 1)}
              >
                A−
              </button>
              <button
                aria-label="Increase question size"
                disabled={size >= 3}
                onClick={() => setSize(size + 1)}
              >
                A+
              </button>
            </div>
            <button
              className={'iconbtn' + (flag ? ' cbtFlag' : '')}
              aria-label={flag ? 'Remove review mark' : 'Mark for review'}
              aria-pressed={flag}
              title={flag ? 'Remove review mark' : 'Mark for review'}
              onClick={() => update({ flags: toggleFlag })}
            >
              <Flag size={18} fill={flag ? 'currentColor' : 'none'} />
            </button>
            <Save app={app} id={id} />
          </div>
          <div
            className="cbtScroll"
            ref={pane}
            style={{ '--font': 17 + size * 2 + 'px', '--scale': 1 + size * 0.16 }}
          >
            <div className="question" key={id}>
              <Content text={q.text} />
            </div>
            <div className="options" aria-label="Answer choices">
              {q.options.map((opt, j) => (
                <button
                  type="button"
                  key={id + j}
                  className={'option' + (a.answers[i] === j ? ' picked' : '')}
                  aria-pressed={a.answers[i] === j}
                  onClick={() => update({ answers: { ...a.answers, [i]: j } })}
                >
                  <i aria-hidden="true" />
                  <span className="cbtNumber">{j + 1}.</span>
                  <Content text={opt} />
                </button>
              ))}
            </div>
          </div>
          <footer className="cbtActions">
            <button className="cbtBtn markNext" onClick={() => forward(true)}>
              Mark for Review &amp; Next
            </button>
            <button
              className="cbtBtn"
              aria-label="Clear response"
              disabled={a.answers[i] == null}
              onClick={clear}
            >
              Clear Response
            </button>
            <span className="cbtGap" />
            <button className="cbtBtn cbtPrevious" disabled={i === lo} onClick={() => jump(i - 1)}>
              Previous
            </button>
            <button className="cbtBtn cbtPrimary cbtNext" onClick={() => forward()}>
              {i < hi ? 'Save & next' : more ? 'Finish section' : 'Finish test'} <ArrowRight size={16} />
            </button>
          </footer>
          <div className="cbtMobileSubmit">
            <span>
              {answered} / {a.ids.length} answered
            </span>
            {more && <button onClick={() => setModal('section')}>Next section</button>}
            <button aria-label="Submit test" onClick={() => setModal('submit')}>
              Submit test
            </button>
          </div>
        </section>
        {palette && (
          <button className="cbtShade" aria-label="Close palette" onClick={() => setPalette(false)} />
        )}
        <aside className={'cbtSide' + (palette ? ' opened' : '')} aria-label="Question navigator">
          <div className="cbtProfile">
            <img src="/avatar.svg" alt="" width="52" height="52" />
            <div>
              <small>Candidate</small>
              <strong>{app.data.name}</strong>
            </div>
            <button className="cbtMenu" aria-label="Close questions" onClick={() => setPalette(false)}>
              <X size={18} />
            </button>
          </div>
          <div className="cbtLegend">
            {states.map(([key, label]) => (
              <div key={key}>
                <span className={'cbtBadge ' + key}>{status.filter((s) => s === key).length}</span>
                {label}
              </div>
            ))}
          </div>
          <div className="cbtSideTitle">
            <strong>{a.timed || a.sections.length === 1 ? section.name : 'All sections'}</strong>
            <span>
              {status.filter((s) => s === 'answered' || s === 'both').length}/{numbers.length}
            </span>
          </div>
          <span className="cbtChoose">Choose a question</span>
          <div className="navNumbers" ref={grid}>
            {numbers.map((j, k) => (
              <button
                key={j}
                className={'cbtBadge ' + status[k]}
                aria-label={'Question ' + (j + 1)}
                aria-current={j === i ? 'true' : undefined}
                title={states.find(([key]) => key === status[k])[1]}
                onClick={() => jump(j)}
              >
                {j + 1}
              </button>
            ))}
          </div>
          <div className="cbtSideActions">
            {more && (
              <button className="cbtBtn" onClick={() => setModal('section')}>
                Next section
              </button>
            )}
            <button className="cbtBtn cbtPrimary" onClick={() => setModal('submit')}>
              Submit test
            </button>
          </div>
        </aside>
      </main>
      {modal === 'help' && (
        <Modal title="Instructions" onClose={() => setModal('')}>
          <h3>{a.title}</h3>
          <ul className="instructions">
            <li>
              {a.ids.length} questions in {a.time} minutes. A correct response earns {a.plus} marks. A
              wrong response costs {a.minus} marks{a.exam === 'SSC MTS' ? ' in Session II only' : ''}.
              Skipped questions carry no penalty.
            </li>
            {a.timed && (
              <li>
                Each section locks when its timer ends or you finish it early. Unused time does not carry
                over.
              </li>
            )}
            <li>
              Select one response. Your choice is saved immediately, even if you navigate using the
              question numbers.
            </li>
            <li>
              Mark for Review &amp; Next flags the question and moves on. Marked answers count towards
              your score. Use the flag icon to remove a mark.
            </li>
            <li>
              Tap a question image to enlarge it. The clock keeps running while you view instructions or
              leave the test.
            </li>
          </ul>
          <div className="actions">
            <button className="btn" onClick={() => setModal('')}>
              Back to test
            </button>
          </div>
        </Modal>
      )}
      {modal === 'paper' && (
        <Modal wide title="Question paper" onClose={() => setModal('')}>
          <p>
            Choose a question to return to it. {a.timed ? 'Only the current section is available.' : ''}
          </p>
          {numbers.map((j) => (
            <div className="cbtPreview" key={j}>
              <button className="link" onClick={() => jump(j)}>
                Q{j + 1} <ArrowRight size={15} />
              </button>
              <Content text={bank[a.ids[j]].text} />
            </div>
          ))}
        </Modal>
      )}

      {['exit', 'submit', 'section'].includes(modal) && (
        <Modal
          title={
            modal === 'exit'
              ? 'Leave the test?'
              : modal === 'section'
                ? 'Finish this section?'
                : 'Submit your test?'
          }
          onClose={() => setModal('')}
        >
          {modal === 'exit' ? (
            <p>Your answers are saved. The timer will keep running while you’re away.</p>
          ) : (
            <>
              <p>
                {modal === 'section'
                  ? 'This section will lock. You will lose the unused time.'
                  : 'Submitting ends the entire test. All selected answers count, including those marked for review.'}
              </p>
              <div className="cbtSummary">
                <div>
                  <strong>Section</strong>
                  <strong>Answered</strong>
                  <strong>Skipped</strong>
                  <strong>Marked</strong>
                </div>
                {a.sections
                  .filter((s) => modal !== 'section' || s === section)
                  .map((s) => {
                    const nums = Array.from({ length: s.to - s.from + 1 }, (_, k) => s.from + k)
                    const done = nums.filter((j) => a.answers[j] != null).length
                    return (
                      <div key={s.from}>
                        <span>{s.name}</span>
                        <span>{done}</span>
                        <span>{nums.length - done}</span>
                        <span>{nums.filter((j) => a.flags.includes(j)).length}</span>
                      </div>
                    )
                  })}
              </div>
            </>
          )}
          <div className="actions">
            <button className="btn white" onClick={() => setModal('')}>
              Go back
            </button>
            <button
              className="btn"
              disabled={seconds <= 0}
              onClick={() => {
                if (remaining(a) <= 0) return
                if (modal === 'exit') app.go('Dashboard')
                else if (modal === 'section') app.update({ active: nextSection(a) })
                else app.submit(a)
              }}
            >
              {modal === 'exit'
                ? 'Save & leave'
                : modal === 'section'
                  ? 'Next section'
                  : 'Confirm submission'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
export function AnswerCard({ app, id, index, a }) {
  const q = bank[id],
    p = papers[q.pid],
    o = a ? outcome(a, index) : null
  const [show, setShow] = useState(!!a)
  return (
    <section className="panel reviewCard">
      <div className="between">
        <div className="flex wrap">
          <h3>Question {index + 1}</h3>
          {a && <span className={'tag ' + o.toLowerCase()}>{o}</span>}
          <span className="muted">
            {label(q.subject)}
            {q.topic >= 0 ? ' · ' + subjects[q.subject].topics[q.topic] : ''}
          </span>
          {a?.durations?.[index] != null && (
            <span className="muted">
              <Timer size={13} /> {timeText(Math.round(a.durations[index] / 1000))}
            </span>
          )}
        </div>
        <Save app={app} id={id} />
      </div>
      <div className="question">
        <Content text={q.text} />
      </div>
      {show ? (
        <>
          <div className="options">
            {q.options.map((s, j) => {
              const correct = q.answer === j,
                mine = a?.answers[index] === j
              return (
                <div className={'option ' + (correct ? 'correct' : mine ? 'incorrect' : '')} key={j}>
                  <span className="letter">{letter(j)}</span>
                  <Content text={s} />
                  {(correct || mine) && (
                    <div className="indicator">
                      {correct ? <Check size={18} /> : <X size={18} />}
                      <span>
                        {correct ? (mine ? 'Your answer · Correct' : 'Correct answer') : 'Your answer'}
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <div className="between wrap source">
            <span>
              {a
                ? (a.answers[index] == null ? 'Skipped' : 'Your answer ' + letter(a.answers[index])) +
                  ' · '
                : ''}
              Correct answer {letter(q.answer)}
            </span>
            {p.source ? (
              <a href={p.source} target="_blank" rel="noreferrer">
                {p.exam} · {p.title}
                {p.sourcePages && ' · PDF pp. ' + p.sourcePages} <ExternalLink size={13} />
              </a>
            ) : (
              <span>PrepPath · Original practice</span>
            )}
          </div>
        </>
      ) : (
        <button className="btn outline" onClick={() => setShow(true)}>
          Show answer
        </button>
      )}
    </section>
  )
}
export function Results({ app, a }) {
  const [filter, set] = useState('All')
  const [sub, setSub] = useState('')
  const subjs = [...new Set(a.ids.map((id) => bank[id].subject))]
  const list = a.ids
    .map((id, i) => ({ id, i }))
    .filter(
      ({ id, i }) =>
        (filter === 'All' || outcome(a, i) === filter) && (!sub || bank[id].subject === sub),
    )
  return (
    <>
      <div className="between wrap topIntro">
        <div>
          <h2>{a.title}</h2>
          <p>
            {a.exam} · {typeName(a.kind)} · {timeText(Math.round((a.end - a.started) / 1000))} taken
          </p>
        </div>
        <button className="btn outline" onClick={() => app.retake(a)}>
          <RotateCcw size={16} />
          Retake test
        </button>
      </div>
      <div className="panel results">
        <div className="score">
          <span>Your score</span>
          <b>
            {a.score} <small>/ {a.max}</small>
          </b>
        </div>
        {[
          [a.right, 'Correct'],
          [a.wrong, 'Incorrect'],
          [a.skipped, 'Skipped'],
          [a.accuracy + '%', 'Accuracy'],
        ].map(([n, l]) => (
          <div key={l}>
            <b>{n}</b>
            {l}
          </div>
        ))}
      </div>
      <Analysis app={app} a={a} />
      <div className="between wrap">
        <h2>Answer review ({list.length})</h2>
        {subjs.length > 1 && (
          <select aria-label="Filter by subject" value={sub} onChange={(e) => setSub(e.target.value)}>
            <option value="">All subjects</option>
            {subjs.map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="tabs small">
        {['All', 'Correct', 'Incorrect', 'Skipped'].map((t) => (
          <button className={filter === t ? 'selected' : ''} key={t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      {list.length ? (
        list.map(({ id, i }) => <AnswerCard key={id + '-' + i} app={app} id={id} a={a} index={i} />)
      ) : (
        <Empty
          title="No questions match this filter"
          desc="Choose another filter to continue your review."
        />
      )}
      <div className="between">
        <button className="link" onClick={() => app.go('My Progress')}>
          <ArrowLeft size={16} />
          Test history
        </button>
        <button className="btn" onClick={() => app.go('Mock Tests')}>
          More tests <ArrowRight size={16} />
        </button>
      </div>
    </>
  )
}

function Analysis({ app, a }) {
  const { rows, weak, penalty } = analyse(a)
  const previous = app.data.sessions.find(
    (t) =>
      t.end < a.end &&
      t.exam === a.exam &&
      t.title === a.title &&
      t.max === a.max &&
      t.ids.every((id, i) => id === a.ids[i]),
  )
  const delta = previous ? a.score - previous.score : 0
  const totalMs = a.end - a.started
  const visited = Object.keys(a.durations || {}).length
  const longest = Object.entries(a.durations || {}).sort((a, b) => b[1] - a[1])[0]
  return (
    <section className="panel analysis">
      <div className="between wrap">
        <h2>Mock analysis</h2>
        {previous && (
          <span className={'tag ' + (delta < 0 ? 'incorrect' : 'finished')}>
            {delta > 0 ? '+' : ''}
            {delta} marks vs last attempt
          </span>
        )}
      </div>
      <div className="analysisMetrics">
        <div>
          <span>Attempted</span>
          <b>
            {a.right + a.wrong} / {a.ids.length}
          </b>
        </div>
        <div>
          <span>Negative marks</span>
          <b>{penalty ? '−' + penalty : '0'}</b>
        </div>
        <div>
          <span>Avg. per visited question</span>
          <b>{visited ? timeText(Math.round(totalMs / visited / 1000)) : '—'}</b>
        </div>
        <div>
          <span>Time remaining</span>
          <b>{timeText(Math.max(0, Math.round(a.time * 60 - totalMs / 1000)))}</b>
        </div>
      </div>
      <div className="breakdown">
        {rows.map((row) => (
          <div key={row.subject} className="subjectResult">
            <div>
              <strong>{label(row.subject)}</strong>
              <p>
                {row.score} / {row.count * a.plus} marks
              </p>
            </div>
            <div className="distribution">
              <div className="scoreStack" aria-hidden="true">
                {[row.right, row.wrong, row.skipped].map((n, i) => (
                  <i key={i} style={{ width: (100 * n) / row.count + '%' }} />
                ))}
              </div>
              <p>
                {row.right} correct · {row.wrong} wrong · {row.skipped} skipped
              </p>
            </div>
            <div>
              <strong>{row.attempted ? row.accuracy + '%' : '—'}</strong>
              <p>Accuracy</p>
            </div>
            <div>
              <strong>{a.durations ? timeText(Math.round(row.ms / 1000)) : '—'}</strong>
              <p>Time</p>
            </div>
          </div>
        ))}
      </div>
      {longest && (
        <p className="timeHint">
          <Timer size={15} /> Most time on Q{Number(longest[0]) + 1} ·{' '}
          {timeText(Math.round(longest[1] / 1000))} · {outcome(a, Number(longest[0]))}. Timing includes
          time away from the test.
        </p>
      )}
      <div className="focus">
        <h3>{weak.length ? 'Chapters to revisit' : 'Next step'}</h3>
        {weak.length ? (
          weak.map((t) => (
            <div className="between" key={t.subject + t.topic}>
              <div>
                <strong>{subjects[t.subject].topics[t.topic]}</strong>
                <p>
                  {t.wrong} incorrect out of {t.attempted} attempted · {t.accuracy}% accuracy
                </p>
              </div>
              {app.exam === a.exam && (
                <button
                  className="link"
                  onClick={() => app.prepare({ kind: 'chapter', s: t.subject, topic: t.topic })}
                >
                  Practise <ArrowRight size={14} />
                </button>
              )}
            </div>
          ))
        ) : (
          <p>
            {!a.wrong && !a.skipped
              ? 'All answers correct. Try another set to test your consistency.'
              : a.wrong
                ? 'Filter by Incorrect to revisit your mistakes below.'
                : 'Review skipped questions below and retry the test to work on coverage.'}
          </p>
        )}
      </div>
    </section>
  )
}
