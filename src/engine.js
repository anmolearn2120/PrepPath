import { shuffle } from './shuffle.js'
import { practiceItems } from './practice.js'
import archive from './questions.json' with { type: 'json' }
import { exams, subjects, stages, short } from './syllabus.js'
import additions from './archive.json' with { type: 'json' }
export const papers = { ...archive }
// Keep large diagrams out of the initial JavaScript and out of the chapter question pools.
// The stable IDs and keys are available immediately for saved attempts and scoring.
for (const { id, answers, ...paper } of additions) {
  const counts = paper.tier2
    ? { q: 30, r: 30, e: 45, g: 25, c: 20 }
    : paper.exam === 'SSC Stenographer'
      ? { g: 50, r: 50, e: 100 }
      : exams[paper.exam].counts
  const sections = Object.entries(counts).flatMap(([s, n]) =>
    Array(n).fill(s === 'civil' && paper.branch ? paper.branch : s),
  )
  const items = [...answers].map((answer, i) => [
    sections[i],
    -1,
    Number(answer),
    ...[0, 1, 2, 3, 4].map((j) => '@' + id + '/' + i + '/' + j),
  ])
  papers[id] = { ...paper, full: true, external: true, items }
}
for (const [key, items] of Object.entries(practiceItems())) {
  papers['drill_' + key] = {
    exam: 'PrepPath',
    title: 'Original practice',
    source: null,
    full: false,
    items,
  }
}
export const bank = {}
const pools = {}
for (const [pid, p] of Object.entries(papers)) {
  p.ids = p.items.map(([subject, topic, answer, text, ...options], i) => {
    const id = pid + '-' + i
    bank[id] = { subject, topic, answer, text, options, pid, id }
    if (!p.external) (pools[subject] ??= []).push(id)
    return id
  })
}
export function pool(s, topic) {
  return (pools[s] || []).filter((id) => topic == null || bank[id].topic === topic)
}
export const nameOf = (s) => subjects[s].name
export const label = (s) => short[s] || nameOf(s)
export const percent = (x, y) => (y ? Math.round((100 * x) / y) : 0)
export const dateKey = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE')
export function daysInRow(dates) {
  let d = new Date(),
    n = 0
  if (!dates.includes(dateKey(d))) d.setDate(d.getDate() - 1)
  while (dates.includes(dateKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
export const initial = {
  exam: 'SSC CGL',
  name: 'Aspirant',
  goal: 20,
  completed: [],
  customChapters: [],
  sessions: [],
  saved: [],
  days: [],
  read: false,
  active: null,
  branch: 'civil',
}
export function load() {
  try {
    const value = localStorage.getItem('prepPath.v1')
    return value ? { ...initial, ...JSON.parse(value) } : initial
  } catch {
    return initial
  }
}
export const topicKey = (exam, stage, s, i) => [exam, stage, s, i].join('/')
export function chapterList(state, stage, subject) {
  const standard = subjects[subject].topics.map((name, id) => ({ name, id }))
  const personal = (state.customChapters ?? []).filter(
    (t) => t.exam === state.exam && t.stage === stage && t.subject === subject,
  )
  return [...personal.reverse(), ...standard]
}
export function progress(state, stage = stages(state.exam)[0], sub) {
  const list = sub ? [sub] : exams[state.exam].stages[stage]
  const keys = list.flatMap((s) =>
    chapterList(state, stage, s).map(({ id }) => topicKey(state.exam, stage, s, id)),
  )
  const total = keys.length,
    done = keys.filter((k) => state.completed.includes(k)).length
  return { total, done, pct: percent(done, total) }
}
export function stats(state) {
  const sessions = state.sessions.filter((s) => s.exam === state.exam)
  const right = sessions.reduce((n, s) => n + s.right, 0),
    attempted = sessions.reduce((n, s) => n + s.right + s.wrong, 0)
  const today = state.sessions
    .filter((s) => dateKey(s.end) === dateKey())
    .reduce((n, s) => n + s.right + s.wrong, 0)
  return {
    sessions,
    right,
    attempted,
    accuracy: percent(right, attempted),
    today,
    streak: daysInRow(state.days),
    ...progress(state),
  }
}
function select(exam, s, topic, count, seed, skip = []) {
  const options = pool(s, topic).filter((id) => papers[bank[id].pid].source)
  const used = new Set(skip)
  const prefs = (id) =>
    (used.has(id) ? 8 : 0) +
    (papers[bank[id].pid].exam === exam ? 0 : 1) +
    (bank[id].pid === 'gd0' && exam !== 'SSC GD' ? 2 : 0)
  const ordered = shuffle(options, seed).sort((a, b) => prefs(a) - prefs(b))
  return ordered.slice(0, count)
}
export const setNumbers = (s) => (s === 'q' || s === 'm' ? [1, 2, 3] : [1, 2])
const variants = new Map()
function selectVariant(exam, s, topic, number) {
  const key = [exam, s, topic].join('/')
  if (!variants.has(key)) {
    const sets = setNumbers(s).map(() => [])
    const candidates = shuffle(pool(s, topic), 91397 + (topic ?? 99) * 137)
    const priority = (id) => {
      const p = papers[bank[id].pid]
      return p.exam === exam ? 0 : p.source ? 1 : 2
    }
    candidates.sort((a, b) => priority(a) - priority(b))
    const used = new Set()
    let count = 0
    for (const id of candidates) {
      const q = bank[id],
        fingerprint = [q.text, ...q.options.slice().sort()].join('|').toLowerCase().replace(/\s/g, '')
      if (used.has(fingerprint)) continue
      used.add(fingerprint)
      sets[count % sets.length].push(id)
      if (++count === 25 * sets.length) break
    }
    variants.set(
      key,
      sets.map((set, i) => shuffle(set, 5079 + i)),
    )
  }
  return variants.get(key)[number - 1]
}
export function makeMock(
  exam,
  { kind = 'full', s, topic, number = 1, pid, branch = 'civil', tier2 = false } = {},
) {
  const config = exams[exam]
  const paper = kind === 'paper' ? papers[pid] : null
  if (paper) {
    tier2 = !!paper.tier2
    branch = paper.branch || branch
  }
  const isFull = kind === 'full' || kind === 'paper'
  let title,
    time = config.time,
    ids = [],
    timed = !!(config.lock && kind === 'full'),
    source = null
  const counts = tier2 ? { q: 30, r: 30, e: 45, g: 25, c: 20 } : { ...config.counts }
  if (tier2) time = 135
  if (exam === 'SSC JE' && branch !== 'civil') {
    delete counts.civil
    counts[branch] = 100
  }
  const seed = number * 6877 + (tier2 ? 941 : 0)
  if (kind === 'paper') {
    let p = papers[pid]
    ids = p.ids
    title = paperName(pid)
    source = p.source
    timed = tier2 || !!paper.timed
    if (exam === 'SSC CPO' && ids.length === 200) time = 120
  } else if (kind === 'full') {
    title =
      (tier2
        ? 'Tier II · Paper I · '
        : exam === 'SSC CGL'
          ? 'Tier I · '
          : exam === 'SSC JE'
            ? label(branch) + ' · '
            : '') +
      'Full mock ' +
      String(number).padStart(2, '0')
    for (const [sub, num] of Object.entries(counts)) {
      const avoid = []
      for (let i = 1; i < number; i++) avoid.push(...select(exam, sub, null, num, 6877 * i, avoid))
      ids.push(...select(exam, sub, null, num, seed, avoid))
    }
  } else {
    title = (topic == null ? nameOf(s) : subjects[s].topics[topic]) + ' · Mock ' + number
    ids = selectVariant(exam, s, topic, number)
    time = Math.max(
      2,
      Math.ceil(ids.length * (config.time / Object.values(config.counts).reduce((v, t) => v + t, 0))),
    )
  }
  const mts = exam === 'SSC MTS'
  if (mts && isFull) timed = true
  const sections = []
  for (const [i, id] of ids.entries()) {
    const sub = bank[id].subject
    const key = mts && isFull ? (['q', 'r'].includes(sub) ? 'Session I' : 'Session II') : label(sub)
    if (sections.at(-1)?.name !== key) sections.push({ name: key, from: i, to: i })
    sections.at(-1).to = i
  }
  sections.forEach((section, i) => {
    section.minutes = tier2 ? [30, 30, 40, 20, 15][i] : time / sections.length
  })
  return {
    exam,
    pyqs: paper?.similar ? 0 : ids.filter((id) => papers[bank[id].pid].source).length,
    kind,
    title,
    time,
    ids,
    timed,
    sections,
    plus: tier2 ? 3 : config.plus,
    minus: tier2 ? 1 : config.minus,
    source,
    tier2,
    stage: !isFull
      ? stages(exam).find((stage) => config.stages[stage].includes(s)) || stages(exam)[0]
      : tier2
        ? 'Tier II'
        : kind === 'paper' && exam === 'SSC Selection Post'
          ? 'Graduate'
          : isFull && mts
            ? 'Both sessions'
            : stages(exam)[0],
    pid,
    topic,
    s,
    number,
    branch,
  }
}
export function paperName(pid) {
  let p = papers[pid]
  return (p.exam === 'SSC JE' ? label(bank[p.ids.at(-1)].subject) + ' · ' : '') + p.title
}
export function begin(mock, now = Date.now()) {
  return {
    ...mock,
    end: undefined,
    right: undefined,
    wrong: undefined,
    score: undefined,
    skipped: undefined,
    accuracy: undefined,
    max: undefined,
    started: now,
    durations: {},
    viewingSince: now,
    deadline: now + mock.time * 60000,
    sectionStart: now,
    answers: {},
    flags: [],
    index: 0,
    section: 0,
  }
}
export function remaining(a, now = Date.now()) {
  const rule = a.timed
    ? (a.sectionStart ?? a.started) +
      (a.sections[a.section].minutes ?? a.time / a.sections.length) * 60000
    : a.deadline
  return Math.max(0, Math.ceil((Math.min(rule, a.deadline) - now) / 1000))
}
export function recordTime(a, now = Date.now()) {
  if (a.viewingSince == null) return a
  const until = Math.min(
    now,
    a.deadline,
    a.timed ? a.sectionStart + a.sections[a.section].minutes * 60000 : Infinity,
  )
  const elapsed = Math.max(0, until - a.viewingSince)
  return {
    ...a,
    viewingSince: now,
    durations: { ...a.durations, [a.index]: (a.durations[a.index] || 0) + elapsed },
  }
}
export function nextSection(a, now = Date.now()) {
  const section = a.section + 1
  return { ...recordTime(a, now), section, index: a.sections[section].from, sectionStart: now }
}
export function deduction(a, id) {
  return a.exam === 'SSC MTS' && ['q', 'r'].includes(bank[id].subject) ? 0 : a.minus
}
export const outcome = (a, i) =>
  a.answers[i] == null ? 'Skipped' : a.answers[i] === bank[a.ids[i]].answer ? 'Correct' : 'Incorrect'
export function finish(a, now = Date.now()) {
  let right = 0,
    wrong = 0,
    score = 0
  a.ids.forEach((id, i) => {
    const o = outcome(a, i)
    if (o === 'Correct') {
      right++
      score += a.plus
    }
    if (o === 'Incorrect') {
      wrong++
      score -= deduction(a, id)
    }
  })
  return {
    ...recordTime(a, now),
    end: Math.min(
      now,
      a.deadline,
      a.timed && a.section === a.sections.length - 1
        ? a.sectionStart + a.sections[a.section].minutes * 60000
        : Infinity,
    ),
    right,
    wrong,
    score,
    skipped: a.ids.length - right - wrong,
    accuracy: percent(right, right + wrong),
    max: a.ids.length * a.plus,
  }
}
export function timeText(n) {
  const pad = (v) => String(v).padStart(2, '0')
  return (
    (n >= 3600 ? pad(Math.floor(n / 3600)) + ':' : '') + pad(Math.floor(n / 60) % 60) + ':' + pad(n % 60)
  )
}

export function analyse(a) {
  const bySubject = {},
    byTopic = {}
  a.ids.forEach((id, i) => {
    const { subject, topic } = bank[id]
    const init = () => ({ subject, topic, count: 0, right: 0, wrong: 0, skipped: 0, penalty: 0, ms: 0 })
    const rows = [(bySubject[subject] ??= init())]
    if (topic >= 0) rows.push((byTopic[subject + '-' + topic] ??= init()))
    for (const row of rows) {
      row.count++
      const o = outcome(a, i)
      if (o === 'Incorrect') {
        row.wrong++
        row.penalty += deduction(a, id)
      } else if (o === 'Correct') row.right++
      else row.skipped++
      row.ms += a.durations?.[i] || 0
      row.attempted = row.wrong + row.right
      row.accuracy = percent(row.right, row.attempted)
      row.score = row.right * a.plus - row.penalty
    }
  })
  const rows = Object.values(bySubject)
  const weak = Object.values(byTopic)
    .filter((t) => t.wrong)
    .sort((a, b) => b.wrong - a.wrong || a.accuracy - b.accuracy)
    .slice(0, 3)
  return { rows, weak, penalty: rows.reduce((total, r) => total + r.penalty, 0) }
}

export function questionState(a, i) {
  const answered = a.answers[i] != null
  if (a.flags.includes(i)) return answered ? 'both' : 'marked'
  if (answered) return 'answered'
  return i === a.index || Object.hasOwn(a.durations || {}, i) ? 'blank' : 'fresh'
}
