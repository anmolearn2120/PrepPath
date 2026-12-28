import { test } from 'node:test'
import assert from 'node:assert/strict'
import { practiceItems } from '../src/practice.js'

// Read the values back from the displayed problem. No generator seeds or stored answers
// are used to calculate expectations. Each list follows the prompt templates for a topic.
function gcd(a, b) {
  return b ? gcd(b, a % b) : a
}
function lcm(a, b) {
  return (a * b) / gcd(a, b)
}
const quant = [
  [
    ([a, b]) => gcd(a - 1, b - 1),
    ([a, b, c]) => lcm(lcm(a, b), c),
    ([a, b]) => a % b,
    ([a, , b]) => Math.floor((b - 1) / a),
  ],
  [
    ([a, b, c, d]) => Math.sqrt(a) + Math.sqrt(b) * c - d,
    ([a, b]) => (a ** 2 - b ** 2) / (a + b),
    ([a, b]) => Math.sqrt(a * b),
    ([a, b, c, d, e, f]) => a / b + c * (d - e) - f,
  ],
  [
    ([a, b, c]) => a * (1 + b / 100) * (1 - c / 100),
    ([a, b, c]) => (b * c) / 100 - a,
    ([a, b, c]) => (b / a) * c,
    ([r, p]) => p / (1 - r / 100),
  ],
  [
    ([p, a, b, c]) => (p * b) / (a + b + c),
    ([a, b, d]) => (d * (a + b)) / (b - a),
    ([a, b, c]) => (b * c) / a,
    ([a, b, x, c, d]) => (b * x * (d - c)) / (b * c - a * d),
  ],
  [
    ([n, a, b]) => (n + 1) * b - n * a,
    ([a]) => a + 3 * 2,
    ([n, a, b, c]) => (n * a - b + c) / n,
    ([a, b]) => 5 * a - b,
  ],
  [
    ([p, r, d]) => p * (1 + r / 100) * (1 - d / 100) - p,
    ([l, p, r]) => (p * (1 + r / 100)) / (1 - l / 100),
    ([a, b, p]) => p * (1 - a / 100) * (1 - b / 100),
    ([p, r]) => p / (1 + r / 100),
  ],
  [
    ([p, t, r]) => p * ((1 + r / 100) ** t - 1 - (t * r) / 100),
    ([r, i]) => i / ((r / 100) * 3),
    ([p, r, t]) => p * ((1 + r / 100) ** t - 1),
    ([p, a, r]) => (100 * (a / p - 1)) / r,
  ],
  [
    ([v, m, w, a, b]) => (v * ((m * b) / a - w)) / (m + w),
    ([a, t, b, u, p]) => (p * a * t) / (a * t + b * u),
    ([a, b, x, y]) => (a * x + b * y) / (x + y),
    ([v, a, b]) => v - (v * a) / b,
  ],
  [
    ([a, b]) => 1 / (1 / a + 1 / b),
    ([a, b]) => 60 / (1 / a - 1 / b),
    ([n, d, m]) => (n * d) / m,
    ([a, d]) => a * (1 - (2 * d) / a),
  ],
  [
    ([l, t, b]) => (l + b) / (l / t),
    ([a, b]) => (a + b) / 2,
    ([a, b, d]) => (d * 60) / (a + b),
    ([d, a, b]) => 60 * d * (1 / a - 1 / b),
  ],
  [
    ([s, p]) => s * s - 2 * p,
    ([a, b, c, d]) => (d + a * b) / (a + c),
    ([d, s]) => d * s,
    ([, x]) => x * x - 2,
  ],
  [([a, b]) => 180 - a - b, ([a, b]) => Math.hypot(a, b) * 5, ([v]) => (180 - v) / 2, ([a]) => a / 2],
  [
    ([r, h, a, b]) => (a / b) * r * r * h,
    ([p]) => (p / 4) ** 2,
    ([h, r, a, b]) => ((a / b) * r * r * h) / 3,
    ([a, b, c]) => 2 * (a * b + b * c + c * a),
  ],
  [
    ([u, v, a, b]) => (a * u + b * v) / Math.hypot(u, v),
    ([d, n, t]) => d * Math.sqrt(n) * Math.tan((t * Math.PI) / 180),
    ([a, b, c, t]) => 2 * a - b + c * Math.sin((t * Math.PI) / 180),
    ([l, t]) => l * Math.cos((t * Math.PI) / 180),
  ],
  [
    ([a, , c, d, , f]) => a + c + d + f,
    ([a, b, c, d, e, f]) => a + b + c - d - e - f,
    ([a, b, c]) => a + b + c,
    ([, b, c, , e, f]) => b + c + e + f,
  ],
]
const stats = [
  [(v) => v.sort((a, b) => a - b)[2], (v) => v.at(-1), ([mean, total]) => 5 * mean - total],
  [
    ([, , , a, b]) => a + b,
    (v) => {
      const f = v.slice(6)
      const i = f.indexOf(Math.max(...f))
      return (v[2 * i] + v[2 * i + 1]) / 2
    },
    ([total, a, b]) => total - a - b,
  ],
  [
    ([v]) => Math.sqrt(v),
    ([s, m]) => (s * m) ** 2,
    ([a, b]) => {
      const mean = (a + b) / 2
      return Math.sqrt(((a - mean) ** 2 + (b - mean) ** 2) / 2)
    },
  ],
  [
    ([a, b]) => Math.round((1000 * a) / (a + b)) / 10,
    ([p]) => 100 - p,
    ([, max, d]) => Math.floor(max / d),
  ],
]
test('Recalculate all quantitative and statistics drill answers from the displayed values', () => {
  const items = practiceItems()
  let checked = 0
  for (const [subject, checks] of [
    ['q', quant],
    ['m', stats],
  ]) {
    checks.forEach((formulae, topic) => {
      const rows = items[subject + '_' + topic]
      rows.forEach(([, , key, prompt, ...options], i) => {
        const values = prompt.match(/[0-9]+/g).map(Number)
        const expected = formulae[i % formulae.length](values)
        const correct = options.map(Number).flatMap((v, j) => (Math.abs(v - expected) < 1e-7 ? [j] : []))
        assert.deepEqual(correct, [key], prompt + ' expected ' + expected + ' keyed ' + options[key])
        checked++
      })
    })
  }
  assert.equal(checked, 1452)
})

import { concepts } from '../src/concepts.js'

test('Concept choices match both directions of the glossary and the displayed column order', () => {
  let checked = 0
  for (const [key, rows] of Object.entries(practiceItems())) {
    const [s, i] = key.split('_')
    const glossary = concepts[s]?.[i]
    if (!glossary) continue
    const pairs = glossary.split('|').map((pair) => pair.split('='))
    const definitions = new Map(pairs)
    const terms = new Map(pairs.map(([term, meaning]) => [meaning, term]))
    assert.equal(definitions.size, pairs.length, key)
    assert.equal(terms.size, pairs.length, key)
    for (const [, , answer, prompt, ...options] of rows) {
      let expected
      if (prompt.includes('<table>')) {
        const columns = [...prompt.matchAll(/<td>.. (.*?)<\/td><td>.. (.*?)<\/td>/g)]
        assert.equal(columns.length, 3)
        expected = columns
          .map(([, term]) => 1 + columns.findIndex(([, , meaning]) => definitions.get(term) === meaning))
          .join(' – ')
      } else if (prompt.includes('\n')) {
        expected = terms.get(prompt.split('\n').at(-1))
      } else {
        expected = definitions.get(prompt.match(/[‘“](.*)[’”]/)[1])
      }
      assert.equal(options[answer], expected, prompt)
      checked++
    }
  }
  assert.equal(checked, 6968)
})
test('Solve original reasoning and reported speech items after the choices have been shuffled', () => {
  const reasoning = {
    r_4: [() => 'Daughter', () => 'Paternal aunt'],
    r_5: [
      ([a, b]) => Math.hypot(a, b),
      ([a, b, c, d]) => Math.hypot(a - c, b - d),
      ([a, b, c]) => Math.hypot(a - c, b),
    ],
    r_6: [([a, b]) => a + b - 1, ([a, b]) => a - b + 1, ([a, b, c]) => a - c - b],
    r_11: [([v]) => 12 * (Math.round(Math.cbrt(v)) - 2), ([n]) => (n - 2) ** 3],
    r_12: [
      ([heads, legs]) => (legs - heads * 2) / 2,
      ([a, b, c, d, , , x]) => b + ((x - a) * (d - b)) / (c - a),
      ([n]) => n + 1,
      ([d]) =>
        new Date(Date.UTC(2024, 0, d)).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }),
    ],
  }
  const drills = practiceItems()
  let checked = 0
  for (const [topic, rules] of Object.entries(reasoning)) {
    drills[topic].forEach(([, , key, prompt, ...options], i) => {
      const values = (prompt.match(/[0-9]+/g) || []).map(Number)
      assert.equal(options[key], String(rules[i % rules.length](values)), prompt)
      checked++
    })
  }
  const irregular = { write: 'written', take: 'taken', send: 'sent', meet: 'met', teach: 'taught' }
  for (const [, , key, prompt, ...options] of drills.e_8) {
    const [, name] = prompt.match(/(\w+) said/)
    const question = prompt.match(/Did you (\w+) (.+)\?/)
    const expected = question
      ? name +
        ' asked me if I had ' +
        (irregular[question[1]] || question[1] + 'ed') +
        ' ' +
        question[2] +
        '.'
      : name + ' said that she would ' + prompt.match(/I will (.+) tomorrow/)[1] + ' the following day.'
    assert.equal(options[key], expected, prompt)
    checked++
  }
  assert.equal(checked, 230)
})

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { papers } from '../src/engine.js'
import audited from './source-keys.json' with { type: 'json' }

test('Ordered keys stay aligned with the reviewed editions and full papers are unique', () => {
  const sha = (text) => createHash('sha256').update(text).digest('hex')
  const sources = Object.entries(papers).filter(([, paper]) => paper.source)
  assert.equal(sources.length, Object.keys(audited).length)
  const seen = new Set()
  for (const [pid, p] of sources) {
    const key = p.items.map((item) => item[2]).join('')
    assert.equal(key.length, audited[pid].count, pid)
    assert.equal(sha(key), audited[pid].keySha256, pid)
    if (!p.full) continue
    const rows = p.external
      ? JSON.parse(readFileSync('public/papers/' + pid + '.json', 'utf8'))
      : p.items.map((item) => item.slice(3))
    const identity = sha(
      rows
        .map(([prompt, ...options]) => JSON.stringify([prompt, ...options.sort()]))
        .sort()
        .join('\n'),
    )
    assert.ok(!seen.has(identity), pid)
    seen.add(identity)
  }
})
