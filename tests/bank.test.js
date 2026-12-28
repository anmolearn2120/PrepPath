import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validatePaper } from '../src/archive.js'
import { existsSync, readFileSync } from 'node:fs'
import {
  bank,
  papers,
  makeMock,
  begin,
  finish,
  nextSection,
  remaining,
  advanceClock,
  retakeMock,
  progress,
  initial,
  stats,
  topicKey,
  chapterList,
  questionState,
  pool,
} from '../src/engine.js'
import { exams, subjects, stages } from '../src/syllabus.js'
test('Every question has four choices and a valid key. All figures exist', () => {
  for (const [id, q] of Object.entries(bank)) {
    assert.ok(q.text)
    assert.equal(q.options.length, 4, id)
    assert.equal(new Set(q.options).size, 4, id)
    assert.ok(q.options.every(Boolean), id)
    assert.ok(q.options[q.answer], id)
    assert.ok(q.topic === -1 || subjects[q.subject].topics[q.topic], id)
    for (const m of [q.text, ...q.options].join(' ').matchAll(/src="(.*?)"/g)) {
      assert.match(m[1], /^\/figures\/[a-z0-9-]+\.(png|jpeg)$/i)
      assert.ok(existsSync('public' + m[1]), m[1])
    }
  }
})
test('Every listed paper has full length and scores correctly with all correct or skipped', () => {
  for (const [pid, paper] of Object.entries(papers)) {
    if (!paper.full) continue
    const a = begin(makeMock(paper.exam, { kind: 'paper', pid }))
    assert.equal(
      a.ids.length,
      paper.tier2
        ? paper.format
          ? paper.format === 'english'
            ? 200
            : 100
          : 150
        : paper.exam === 'SSC CPO' && !paper.external
          ? 200
          : Object.values(exams[paper.exam].counts).reduce((a, b) => a + b),
    )
    assert.equal(finish(a).skipped, a.ids.length)
    assert.equal(finish(a).score, 0)
    a.ids.forEach((id, i) => (a.answers[i] = bank[id].answer))
    const done = finish(a)
    assert.equal(done.score, done.max)
    assert.equal(done.accuracy, 100)
  }
})
test('Every exam and JE branch has enough questions for all full-length mocks', () => {
  for (const [exam, cfg] of Object.entries(exams))
    for (const branch of exam === 'SSC JE' ? ['civil', 'electrical', 'mechanical'] : ['civil']) {
      for (let number = 1; number <= 3; number++) {
        const m = makeMock(exam, { branch, number })
        const count = Object.values(cfg.counts).reduce((a, b) => a + b)
        assert.equal(m.ids.length, count, exam)
        assert.equal(new Set(m.ids).size, count)
        assert.ok(m.ids.every((id) => bank[id]))
      }
    }
})
test('Every CGL Tier I chapter and subject has a PYQ set', () => {
  for (const s of exams['SSC CGL'].stages['Tier I']) {
    assert.equal(makeMock('SSC CGL', { kind: 'subject', s }).ids.length, 25)
    for (const [i, t] of subjects[s].topics.entries()) {
      const ids = makeMock('SSC CGL', { kind: 'chapter', s, topic: i }).ids
      assert.ok(ids.length >= 5, t)
      assert.ok(ids.every((id) => bank[id].topic === i && bank[id].subject === s))
    }
  }
})
test('CGL timer boundaries, early section switch, negative marks and attempted-only accuracy', () => {
  const a = begin(makeMock('SSC CGL'), 0)
  assert.equal(remaining(a, 0), 900)
  assert.equal(remaining(a, 900000), 0)
  const b = nextSection(a, 300000)
  assert.equal(remaining(b, 300000), 900)
  assert.equal(b.index, 25)
  b.answers[0] = bank[b.ids[0]].answer
  b.answers[25] = (bank[b.ids[25]].answer + 1) % 4
  const r = finish(b, 310000)
  assert.deepEqual([r.right, r.wrong, r.skipped, r.score, r.accuracy, r.started], [1, 1, 98, 1.5, 50, 0])
  const past = begin(makeMock('SSC CGL', { kind: 'paper', pid: 'T0' }), 0)
  assert.equal(remaining(past, 0), 900)
})
test('MTS charges one mark for a wrong answer in session II only', () => {
  const a = begin(makeMock('SSC MTS'))
  for (const i of [0, 19, 20, 39, 40, 89]) a.answers[i] = (bank[a.ids[i]].answer + 2) % 4
  assert.equal(finish(a).score, -2)
  assert.equal(a.sections[0].to, 39)
})
test('Exam and tier progress are independent', () => {
  const d = { ...initial, completed: [topicKey('SSC CGL', 'Tier I', 'q', 3)] }
  assert.equal(progress(d).done, 1)
  assert.equal(progress(d, 'Tier II').done, 0)
  assert.equal(progress({ ...d, exam: 'SSC CHSL' }).done, 0)
})
test('Tier II Paper I practice uses 150 questions and five separate time limits', () => {
  let a = begin(makeMock('SSC CGL', { kind: 'full', tier2: true }), 0)
  assert.equal(a.ids.length, 150)
  assert.deepEqual(
    a.sections.map((s) => s.minutes),
    [30, 30, 40, 20, 15],
  )
  assert.equal(remaining(a, 0), 1800)
  a = nextSection(nextSection(a, 9000), 16000)
  assert.equal(remaining(a, 16000), 2400)
  a.answers[0] = bank[a.ids[0]].answer
  a.answers[1] = (bank[a.ids[1]].answer + 1) % 4
  assert.equal(finish(a).score, 2)
})

import { allSubjects } from '../src/syllabus.js'
import { analyse, recordTime, setNumbers } from '../src/engine.js'
test('All numbered sets contain exactly 25 distinct questions and do not repeat across a chapter or subject', () => {
  for (const exam of Object.keys(exams)) {
    let chapters = 0,
      sectionals = 0
    for (const s of allSubjects(exam)) {
      if (!pool(s).length) continue
      const numbers = setNumbers(s)
      assert.equal(numbers.length, ['q', 'm'].includes(s) ? 3 : 2)
      for (const topic of [undefined, ...subjects[s].topics.keys()]) {
        const kind = topic == null ? 'subject' : 'chapter',
          seen = new Set()
        for (const number of numbers) {
          const opts = { kind, s, topic, number }
          const m = makeMock(exam, opts)
          assert.equal(m.ids.length, 25, JSON.stringify(opts))
          assert.deepEqual(makeMock(exam, opts).ids, m.ids)
          for (const id of m.ids) {
            const q = bank[id]
            assert.equal(q.subject, s)
            if (topic != null) assert.equal(q.topic, topic)
            const fingerprint = [q.text, ...q.options.slice().sort()]
              .join('|')
              .toLowerCase()
              .replace(/\s/g, '')
            assert.ok(!seen.has(fingerprint), id)
            seen.add(fingerprint)
          }
          if (exam === 'SSC CGL' && exams[exam].stages['Tier I'].includes(s))
            assert.ok(m.pyqs > 0, m.title)
          if (topic == null) sectionals++
          else chapters++
        }
      }
    }
    if (exam === 'SSC CGL') assert.deepEqual([chapters, sectionals], [177, 18])
  }
})
test('CGL Tier I shifts have distinct source references and four complete sections each', () => {
  const papersList = Object.values(papers).filter(
    (p) => p.full && p.exam === 'SSC CGL' && !p.tier2 && !p.similar,
  )
  assert.equal(papersList.length, 118)
  assert.equal(new Set(papersList.map((p) => p.title)).size, papersList.length)
  assert.equal(
    new Set(
      papersList.map((p) =>
        p.sourcePages ? [p.source, p.title.split(' · ')[0], p.sourcePages].join('/') : p.source,
      ),
    ).size,
    papersList.length,
  )
  for (const p of papersList) {
    assert.match(p.source, /^https:\/\//)
    for (const s of ['q', 'r', 'e', 'g'])
      assert.equal(p.ids.filter((id) => bank[id].subject === s).length, 25)
  }
})
test('Mock analysis records revisits, ends on the deadline, charges actual penalties and resets on retake', () => {
  let a = begin(makeMock('SSC CGL', { kind: 'chapter', s: 'q', topic: 3, number: 3 }), 0)
  a.answers[0] = bank[a.ids[0]].answer
  a.answers[1] = (bank[a.ids[1]].answer + 1) % 4
  a = { ...recordTime(a, 1000), index: 1 }
  a = { ...recordTime(a, 4000), index: 0 }
  const d = finish(a, 7000),
    detail = analyse(d)
  assert.deepEqual(d.durations, { 0: 4000, 1: 3000 })
  assert.equal(detail.rows.length, 1)
  assert.equal(detail.rows[0].ms, 7000)
  assert.equal(detail.penalty, 0.5)
  assert.deepEqual(
    [detail.rows[0].score, detail.rows[0].accuracy, detail.rows[0].skipped],
    [1.5, 50, 23],
  )
  assert.equal(detail.weak[0].topic, 3)
  const r = begin(d, 9000)
  assert.deepEqual(r.durations, {})
  assert.deepEqual(r.answers, {})
  assert.equal(finish(r, 1e9).durations[0], r.time * 60000)
  let b = begin(makeMock('SSC CGL'), 0)
  b = nextSection(b, 900000)
  assert.equal(b.durations[0], 900000)
  assert.equal(finish(b, 905000).durations[25], 5000)
})

test('Archived full papers have complete payloads, matching keys and valid local images', () => {
  const imported = Object.entries(papers).filter(([, p]) => p.external)
  const sources = new Set()
  for (const [pid, p] of imported) {
    const rows = JSON.parse(readFileSync('public/papers/' + pid + '.json', 'utf8'))
    validatePaper(pid, rows)
    const reference =
      p.source + (p.sourcePages ? '/' + p.title.split(' · ')[0] + '/' + p.sourcePages : '')
    assert.ok(!sources.has(reference), reference)
    sources.add(reference)
    assert.match(p.source, /^https:\/\//)
    const mock = makeMock(p.exam, { kind: 'paper', pid })
    assert.equal(mock.pyqs, p.similar ? 0 : rows.length)
    for (const [i, row] of rows.entries()) {
      assert.equal(new Set(row.slice(1)).size, 4, pid + ' Q' + (i + 1))
      assert.ok(row[bank[mock.ids[i]].answer + 1])
      for (const text of row) {
        assert.doesNotMatch(
          text,
          /Chosen Option|Correct Answer: [A-D]|Candidate Name|Roll Number|Question ID :|Sol: /,
        )
        for (const [, raw] of text.matchAll(/base64,([^"]+)"/g)) {
          const bytes = Buffer.from(raw, 'base64')
          assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
          assert.equal(bytes.readUInt32LE(4) + 8, bytes.length)
        }
      }
    }
  }
  assert.equal(imported.filter(([, p]) => p.similar).length, 44)
})
test('Current CGL archive uses the exam cycle, timed sections and the Tier II key', () => {
  const latest = makeMock('SSC CGL', { kind: 'paper', pid: 'c261028s3' })
  assert.equal(latest.timed, true)
  assert.deepEqual(
    latest.sections.map((s) => s.minutes),
    [15, 15, 15, 15],
  )
  const second = makeMock('SSC CGL', { kind: 'paper', pid: 'c260119t2' })
  assert.equal(second.tier2, true)
  assert.equal(papers[second.pid].cycle, 2025)
  assert.deepEqual(
    second.sections.map((s) => s.minutes),
    [30, 30, 40, 20, 15],
  )
  assert.deepEqual([second.time, second.plus, second.minus], [135, 3, 1])
  const attempt = begin(second)
  attempt.answers[0] = 3
  assert.equal(finish(attempt).score, 3)
})

test('Personal chapters use stable keys and stay inside one exam, stage and subject', () => {
  const chapter = {
    exam: initial.exam,
    stage: 'Tier I',
    subject: 'q',
    id: 'custom-' + '1'.repeat(32),
    name: 'My topic',
  }
  const original = progress(initial, chapter.stage, chapter.subject)
  const state = {
    ...initial,
    customChapters: [chapter],
    completed: [topicKey(initial.exam, chapter.stage, 'q', chapter.id)],
  }
  assert.equal(progress(state).total, progress(initial).total + 1)
  assert.equal(stats(state).done, 1)
  assert.equal(progress(state, chapter.stage, 'q').total, original.total + 1)
  assert.equal(chapterList(state, chapter.stage, 'q')[0].name, 'My topic')
  const renamed = { ...state, customChapters: [{ ...chapter, name: 'New topic' }] }
  assert.deepEqual(progress(renamed), progress(state))
  for (const [exam, stage, subject] of [
    [initial.exam, 'Tier II', 'q'],
    ['SSC CHSL', 'Tier I', 'q'],
    [initial.exam, 'Tier I', 'r'],
  ]) {
    assert.deepEqual(
      progress({ ...state, exam }, stage, subject),
      progress({ ...initial, exam }, stage, subject),
    )
  }
  assert.deepEqual(progress({ ...state, customChapters: undefined }), progress(initial))
})
test('Question palette distinguishes unvisited, skipped, answered and both review states', () => {
  const a = { answers: { 2: 0, 4: 3 }, flags: [3, 4], index: 1, durations: { 5: 0 } }
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5].map((i) => questionState(a, i)),
    ['fresh', 'blank', 'answered', 'marked', 'both', 'blank'],
  )
})

test('Every paper has complete timed sections with contiguous question ranges', () => {
  const archive = Object.entries(papers).filter(([, p]) => p.full)
  for (const [pid, p] of archive) {
    const a = begin(makeMock(p.exam, { kind: 'paper', pid }), 0)
    assert.ok(a.timed, pid)
    let count = 0,
      elapsed = 0
    for (const section of a.sections) {
      assert.equal(section.from, count)
      assert.ok(section.minutes > 0)
      count = section.to + 1
      elapsed += section.minutes
    }
    assert.equal(count, a.ids.length, pid)
    assert.equal(elapsed, a.time, pid)
    assert.equal(advanceClock(a, a.time * 60000).expired, true, pid)
  }
  assert.equal(archive.filter(([, p]) => p.tier2).length, 13)
  assert.equal(archive.filter(([, p]) => p.cycle === 2025 && !p.tier2 && !p.similar).length, 37)
})
test('A sleeping tab catches up, preserves answers and cannot earn time back after early handoff', () => {
  const mock = makeMock('SSC CGL', { kind: 'paper', pid: 'c250912s1' })
  const a = begin(mock, 0)
  a.answers[0] = bank[a.ids[0]].answer
  const b = nextSection(a, 60000)
  const { attempt: c, expired } = advanceClock(b, 32 * 60000)
  assert.equal(expired, false)
  assert.deepEqual([c.section, c.index, remaining(c, 32 * 60000)], [3, 75, 14 * 60])
  const late = advanceClock(b, 120 * 60000)
  assert.ok(late.expired)
  const done = finish(late.attempt, 120 * 60000)
  assert.equal(done.score, 2)
  assert.equal(done.end, 46 * 60000)
  assert.equal(retakeMock({ ...done, timed: false }).timed, true)
})
test('Specialist and pre-2022 papers use the original duration, marks and deduction', () => {
  for (const [pid, minutes, plus, minus] of [
    ['c250119stat', [120], 2, 0.5],
    ['c230304fin', [48, 72], 2, 0.5],
    ['c220129qa', [120], 2, 0.5],
    ['c220808en', [120], 1, 0.25],
  ]) {
    const a = begin(makeMock('SSC CGL', { kind: 'paper', pid }), 0)
    assert.deepEqual(
      a.sections.map((s) => s.minutes),
      minutes,
    )
    assert.deepEqual([a.plus, a.minus, a.time], [plus, minus, 120])
    a.answers[0] = bank[a.ids[0]].answer
    a.answers[1] = (bank[a.ids[1]].answer + 1) % 4
    assert.equal(finish(a, 5000).score, plus - minus)
  }
})
