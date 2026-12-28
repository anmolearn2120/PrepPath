// Only the question being viewed, its review, or the start dialog needs the paper payload.
import { useEffect, useState } from 'react'
import { papers } from './engine.js'

const cache = new Map()
const requests = new Map()
const allowed =
  /<\/?u>|<img alt="(?:Question (?:\d+|figure)|Option [A-D])" width="\d+" src="data:image\/webp;base64,[a-zA-Z0-9+/=]+">/g

async function loadPaper(pid) {
  const embedded = document.getElementById('paper-' + pid)
  let rows
  if (embedded) rows = JSON.parse(embedded.textContent)
  else {
    const response = await fetch('/papers/' + pid + '.json')
    if (!response.ok) throw new Error('Could not load paper')
    rows = await response.json()
  }
  validatePaper(pid, rows)
  if (cache.size >= 5) cache.delete(cache.keys().next().value)
  cache.set(pid, rows)
  return rows
}

export function usePaper(pid) {
  const [loaded, setLoaded] = useState(null)
  const [attempt, retry] = useState(0)
  const remote = papers[pid]?.external
  const rows = cache.get(pid) || (loaded && loaded.pid === pid && loaded.rows)
  const error = loaded && loaded.pid === pid && loaded.error && loaded.attempt === attempt
  useEffect(() => {
    if (!remote || rows || error) return
    let active = true
    if (!requests.has(pid))
      requests.set(
        pid,
        loadPaper(pid).finally(() => requests.delete(pid)),
      )
    requests.get(pid).then(
      (rows) => {
        if (active) setLoaded({ pid, rows })
      },
      () => {
        if (active) setLoaded({ pid, error: true, attempt })
      },
    )
    return () => {
      active = false
    }
  }, [pid, rows, remote, attempt, error])
  return { rows, error, ready: !remote || !!rows, retry: () => retry((n) => n + 1) }
}

export function validatePaper(pid, rows) {
  if (
    !Array.isArray(rows) ||
    rows.length !== papers[pid].ids.length ||
    rows.some(
      (row) =>
        !Array.isArray(row) ||
        row.length !== 5 ||
        row.some(
          (text) => typeof text !== 'string' || !text.trim() || text.replace(allowed, '').includes('<'),
        ),
    )
  )
    throw new Error('Incomplete paper')
}
