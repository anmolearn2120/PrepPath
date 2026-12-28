import { test } from 'node:test'
import assert from 'node:assert/strict'
import { studyGroups, expandCompleted } from '../src/curriculum.js'
import {
  initial,
  topicKey,
  progress,
  restoreProgress,
  revisionStats,
  withRevision,
  chapterList,
  practiceSummary,
  papers,
} from '../src/engine.js'
import { exams, subjects } from '../src/syllabus.js'

test('Each lesson is uniquely addressable and every previous topic maps to lessons', () => {
  for (const [exam, config] of Object.entries(exams)) {
    for (const [stage, ids] of Object.entries(config.stages)) {
      for (const s of ids) {
        const items = chapterList({ exam }, stage, s)
        assert.ok(items.length)
        assert.equal(new Set(items.map((c) => c.id)).size, items.length)
        if (!studyGroups[s]) continue
        for (const c of items) {
          assert.match(c.id, /^[a-z][a-z0-9-]+$/)
          assert.ok(c.parent === null || subjects[s].topics[c.parent])
        }
        for (const index of subjects[s].topics.keys()) {
          const old = topicKey(exam, stage, s, index)
          const expected = items
            .filter((c) => c.parent === index)
            .map((c) => topicKey(exam, stage, s, c.id))
          assert.ok(expected.length, old)
          assert.deepEqual(expandCompleted([old]), expected)
        }
      }
    }
  }
})
test('Science and history split into six units. Imported completion stays separate from revision.', () => {
  const prefix = 'SSC CGL/Tier I/'
  const original = [prefix + 'g/4', prefix + 'g/0', prefix + 'q/6', prefix + 'q/custom-my-id']
  const restored = restoreProgress({ completed: original })
  assert.deepEqual(restoreProgress(restored), restored)
  for (const name of [
    'Physics',
    'Chemistry',
    'Biology',
    'Ancient History',
    'Medieval History',
    'Modern History',
  ]) {
    const { chapters } = studyGroups.g.find((g) => g.name === name)
    assert.ok(chapters.length >= 5)
    for (const c of chapters) assert.ok(restored.completed.includes(prefix + 'g/' + c.id))
  }
  assert.ok(restored.completed.includes(prefix + 'q/custom-my-id'))
  assert.ok(restored.completed.includes(prefix + 'q/ci'))
  assert.ok(!restored.completed.includes(prefix + 'q/probability'))
  assert.equal(revisionStats(restored, 'Tier I').rounds, 0)
  assert.equal(progress(restored, 'Tier II').done, 0)
  assert.equal(progress(initial).total, 283)
})
test('Revisits count separately, never go below zero or tick off syllabus', () => {
  const math = 'SSC CGL/Tier I/q/ci'
  const science = 'SSC CGL/Tier I/g/units'
  let state = { ...initial, revisions: withRevision({}, math, 3) }
  state.revisions = withRevision(state.revisions, science, 2)
  assert.equal(revisionStats(state, 'Tier I').rounds, 5)
  assert.equal(revisionStats(state, 'Tier I').done, 2)
  assert.equal(revisionStats(state, 'Tier I', 'g').rounds, 2)
  assert.equal(revisionStats(state, 'Tier II').done, 0)
  assert.equal(progress(state).done, 0)
  state.revisions = withRevision(state.revisions, science, -1)
  assert.equal(revisionStats(state, 'Tier I').rounds, 3)
  assert.equal(revisionStats({ ...state, exam: 'SSC CHSL' }, 'Tier I').rounds, 0)
})
test('Practice totals isolate retakes, similar papers, subject drills, other exams and active attempts', () => {
  const findPid = (similar) =>
    Object.keys(papers).find(
      (id) => papers[id].exam === initial.exam && papers[id].full && !!papers[id].similar === similar,
    )
  const full = { kind: 'full', exam: initial.exam, end: 100 }
  const paper = { ...full, kind: 'paper', pid: findPid(false) }
  const stats = practiceSummary({
    ...initial,
    active: full,
    sessions: [
      full,
      { ...full, end: 200, stage: 'Tier II' },
      paper,
      { ...paper, end: 300 },
      { ...paper, pid: findPid(true) },
      { ...full, end: undefined },
      { ...full, exam: 'SSC CHSL' },
      { ...full, kind: 'subject' },
      { ...full, kind: 'chapter' },
    ],
  })
  assert.equal(stats.full.length, 2)
  assert.equal(stats.past.length, 2)
  assert.equal(stats.unique, 1)
})
