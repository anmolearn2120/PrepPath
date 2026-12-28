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
  ChevronLeft,
  ExternalLink,
  LayoutGrid,
  LogOut,
  RotateCcw,
} from 'lucide-react'
import {
  bank,
  analyse,
  recordTime,
  papers,
  percent,
  nameOf,
  label,
  outcome,
  remaining,
  nextSection,
  timeText,
  deduction,
} from './engine.js'
import { Modal, Content, typeName, Bar, Empty } from './ui.jsx'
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
        <li>
          {m.tier2
            ? 'Section limits are 30 min for maths, 30 for reasoning, 40 for English, 20 for awareness and 15 for computer knowledge. Finished sections lock. The qualifying computer section is included in the practice score. DEST is separate.'
            : m.timed
              ? 'Each section has its own ' +
                m.time / m.sections.length +
                '-minute timer. You cannot return to a finished section.'
              : 'Move freely between questions until you submit or the timer runs out.'}
        </li>
        <li>Answers save automatically. The clock keeps running if you leave or refresh.</li>
        <li>Review your score and every correct answer after submission.</li>
      </ul>
      <p className="note">
        {m.kind === 'paper'
          ? papers[m.pid].similar
            ? 'Reconstructed practice paper from Adda247. The questions may differ from the actual shift.'
            : 'Archived SSC paper. Responses are scored using the key in the source PDF.'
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
export function Runner({ app, a, now }) {
  const [modal, setModal] = useState('')
  const [palette, setPalette] = useState(false)
  const i = a.index,
    id = a.ids[i],
    q = bank[id],
    section = a.sections[a.section],
    seconds = remaining(a, now)
  const lo = a.timed ? section.from : 0,
    hi = a.timed ? section.to : a.ids.length - 1
  const answered = Object.keys(a.answers).length,
    flag = a.flags.includes(i)
  const more = a.timed && a.section < a.sections.length - 1
  const update = (patch) => app.update({ active: { ...a, ...patch } })
  function jump(index) {
    update({ ...recordTime(a), index })
    setPalette(false)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    setModal('')
    setPalette(false)
  }, [a.section])
  return (
    <div className="testing">
      <div className="testHeader">
        <div className="flex">
          <img src="/logo.svg" width="36" alt="PrepPath" />
          <div>
            <strong>{a.title}</strong>
            <p>
              {a.exam} · {typeName(a.kind)}
            </p>
          </div>
        </div>
        <div className="flex">
          <span className={'clock ' + (seconds < 60 ? 'red' : '')}>
            <Timer size={19} />
            {timeText(seconds)}
          </span>
          <button
            aria-label="Leave test"
            className="iconbtn"
            onClick={() => setModal('exit')}
            title="Leave test"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
      <main className="examMain">
        <div className="between wrap testStatus">
          <strong>
            {a.timed
              ? 'Section ' + (a.section + 1) + ' of ' + a.sections.length + ' · ' + section.name
              : nameOf(q.subject)}
          </strong>
          <div className="flex">
            <span>
              {answered} / {a.ids.length} answered
            </span>
            <button className="btn outline mini mobilePalette" onClick={() => setPalette(!palette)}>
              <LayoutGrid size={16} /> Questions
            </button>
          </div>
        </div>
        <Bar value={percent(answered, a.ids.length)} />
        <div className="examGrid">
          <section className="panel questionPanel">
            <div className="between">
              <div className="flex wrap">
                <h2>Question {i + 1}</h2>
                <span className="tag finished">+{a.plus}</span>
                <span className="tag incorrect">{deduction(a, id) ? '−' + deduction(a, id) : '0'}</span>
              </div>
              <Save app={app} id={id} />
            </div>
            <div className="question">
              <Content text={q.text} />
            </div>
            <div className="options">
              {q.options.map((opt, j) => (
                <button
                  key={j}
                  className={'option' + (a.answers[i] === j ? ' picked' : '')}
                  aria-pressed={a.answers[i] === j}
                  onClick={() => update({ answers: { ...a.answers, [i]: j } })}
                >
                  <span className="letter">{letter(j)}</span>
                  <Content text={opt} />
                </button>
              ))}
            </div>
            <div className="questionTools between">
              <button
                className={'link ' + (flag ? 'orange' : '')}
                onClick={() =>
                  update({ flags: flag ? a.flags.filter((x) => x !== i) : [...a.flags, i] })
                }
              >
                <Flag size={16} fill={flag ? 'currentColor' : 'none'} />
                {flag ? 'Marked for review' : 'Mark for review'}
              </button>
              <button
                className="link quiet"
                disabled={a.answers[i] == null}
                onClick={() => {
                  const answers = { ...a.answers }
                  delete answers[i]
                  update({ answers })
                }}
              >
                Clear response
              </button>
            </div>
            <div className="between nextRow">
              <button className="btn white" disabled={i === lo} onClick={() => jump(i - 1)}>
                <ChevronLeft size={16} />
                Previous
              </button>
              <button
                className="btn"
                onClick={() => (i < hi ? jump(i + 1) : setModal(more ? 'section' : 'submit'))}
              >
                {i < hi ? 'Save & next' : more ? 'Next section' : 'Submit test'} <ArrowRight size={17} />
              </button>
            </div>
          </section>
          <aside className={'panel palette ' + (palette ? 'show' : '')}>
            <div className="between">
              <h3>Question navigator</h3>
              <button
                className="mobilePalette iconbtn"
                aria-label="Close questions"
                onClick={() => setPalette(false)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="navNumbers">
              {a.ids.map(
                (id, j) =>
                  j >= lo &&
                  j <= hi && (
                    <button
                      key={j}
                      aria-label={'Question ' + (j + 1)}
                      className={[
                        a.answers[j] != null ? 'answered' : '',
                        a.flags.includes(j) ? 'flagged' : '',
                        i === j ? 'current' : '',
                      ].join(' ')}
                      onClick={() => jump(j)}
                    >
                      {j + 1}
                    </button>
                  ),
              )}
            </div>
            <div className="legend">
              <span>Answered</span>
              <span>Unanswered</span>
              <span>Marked</span>
            </div>
            {more && (
              <button className="btn outline" onClick={() => setModal('section')}>
                Next section <ArrowRight size={15} />
              </button>
            )}
            <button className="btn" onClick={() => setModal('submit')}>
              Submit test
            </button>
          </aside>
        </div>
        <div className="mobileBottom">
          <button className="link" onClick={() => setModal('submit')}>
            Submit test
          </button>
        </div>
      </main>
      {modal && (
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
            <p>Your answers are saved on this device. The timer will keep running while you’re away.</p>
          ) : modal === 'section' ? (
            <p>
              You won’t be able to change these answers after moving to the next section. Any unused time
              will be lost.
            </p>
          ) : (
            <>
              <p>You can review your answers after submitting.</p>
              <div className="testStats">
                {[
                  [answered, 'Answered'],
                  [a.ids.length - answered, 'Skipped'],
                  [a.flags.length, 'Marked'],
                ].map(([v, t]) => (
                  <div key={t}>
                    <b>{v}</b>
                    {t}
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="actions">
            <button className="btn white" onClick={() => setModal('')}>
              Go back
            </button>
            <button
              className="btn"
              onClick={() => {
                if (modal === 'exit') app.go('Dashboard')
                else if (modal === 'section') {
                  app.update({ active: nextSection(a) })
                  window.scrollTo(0, 0)
                } else app.submit(a)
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
                {p.exam} · {p.title} <ExternalLink size={13} />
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
