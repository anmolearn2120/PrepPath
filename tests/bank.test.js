import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import {
  bank,
  papers,
  makeMock,
  begin,
  finish,
  nextSection,
  remaining,
  progress,
  initial,
  stats,
  topicKey,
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
      paper.exam === 'SSC CPO' ? 200 : Object.values(exams[paper.exam].counts).reduce((a, b) => a + b),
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
  assert.equal(remaining(past, 0), 3600)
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
test('28 distinct CGL shifts, 100 questions and four complete sections each', () => {
  const papersList = Object.values(papers).filter((p) => p.full && p.exam === 'SSC CGL')
  assert.equal(papersList.length, 28)
  assert.equal(new Set(papersList.map((p) => p.title)).size, 28)
  assert.equal(new Set(papersList.map((p) => p.source)).size, 28)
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
