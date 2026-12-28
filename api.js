import { MongoClient } from 'mongodb'
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { bank, chapterList, topicKey } from './src/engine.js'
import { exams } from './src/syllabus.js'

const derive = promisify(scrypt)
const sessionLife = 30 * 86400,
  tokenHash = (token) => createHash('sha256').update(token).digest('hex')
const limited = new Map()
function limit(key, max) {
  const now = Date.now()
  if (limited.size > 2000) for (const [k, v] of limited) if (v.until <= now) limited.delete(k)
  let record = limited.get(key)
  if (!record || record.until <= now) {
    record = { count: 0, until: now + 600000 }
    limited.set(key, record)
  }
  if (++record.count > max) fail(429, 'Too many attempts. Please wait 10 minutes.')
}
function fail(status, message) {
  throw Object.assign(new Error(message), { status })
}
function send(res, status, data) {
  const json = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(json)
}
let connecting
export async function database() {
  if (!connecting)
    connecting = (async () => {
      const url = process.env.MONGODB_URI
      if (!url) fail(503, 'Database is not configured. You can still practise as a guest.')
      const client = new MongoClient(url, { maxPoolSize: 10, serverSelectionTimeoutMS: 6000 })
      try {
        await client.connect()
        const db = client.db(process.env.MONGODB_DB || 'preppath')
        const users = db.collection('preppath_users'),
          sessions = db.collection('preppath_sessions')
        await users.createIndex({ email: 1 }, { unique: true })
        await sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 })
        return { users, sessions, client, db }
      } catch (error) {
        await client.close()
        throw error
      }
    })().catch((error) => {
      connecting = null
      throw error
    })
  return connecting
}
async function input(req) {
  // Require a non-simple same-origin request. The Vercel frontend reverse-proxies /api.
  if (
    req.headers['x-preppath'] !== '1' ||
    req.headers['content-type']?.split(';')[0] !== 'application/json' ||
    req.headers['sec-fetch-site'] === 'cross-site'
  )
    fail(403, 'Invalid request origin.')
  let size = 0,
    chunks = []
  for await (const part of req) {
    size += part.length
    if (size > 6 * 1024 * 1024) fail(413, 'Progress is too large to sync.')
    chunks.push(part)
  }
  try {
    const obj = JSON.parse(Buffer.concat(chunks).toString())
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj
  } catch {}
  fail(400, 'Invalid JSON request.')
}
function validChapters(list) {
  if (list === undefined) return true // Older accounts and guest progress
  const ids = new Set()
  if (!Array.isArray(list)) return false
  for (const t of list) {
    if (
      !t ||
      typeof t.id !== 'string' ||
      !/^custom-[a-f0-9]{32}$/.test(t.id) ||
      ids.has(t.id) ||
      typeof t.name !== 'string' ||
      !t.name.trim() ||
      t.name.length > 100 ||
      typeof t.exam !== 'string' ||
      !Object.hasOwn(exams, t.exam) ||
      typeof t.stage !== 'string' ||
      !Object.hasOwn(exams[t.exam].stages, t.stage) ||
      !exams[t.exam].stages[t.stage].includes(t.subject)
    )
      return false
    ids.add(t.id)
  }
  return true
}
const revisionKeys = new Set()
for (const [exam, config] of Object.entries(exams)) {
  for (const [stage, subjects] of Object.entries(config.stages)) {
    for (const s of subjects) {
      for (const c of chapterList({ exam }, stage, s)) revisionKeys.add(topicKey(exam, stage, s, c.id))
    }
  }
}
function validRevisions({ revisions, customChapters }) {
  if (revisions === undefined) return true
  if (!revisions || typeof revisions !== 'object' || Array.isArray(revisions)) return false
  const personal = new Set((customChapters ?? []).map((t) => topicKey(t.exam, t.stage, t.subject, t.id)))
  return Object.entries(revisions).every(
    ([key, count]) =>
      (revisionKeys.has(key) || personal.has(key)) && Number.isSafeInteger(count) && count > 0,
  )
}
function validProgress(d) {
  const strings = (list) =>
    Array.isArray(list) && list.every((i) => typeof i === 'string' && i.length < 256)
  const validTest = (t) =>
    t &&
    Object.hasOwn(exams, t.exam) &&
    Array.isArray(t.ids) &&
    t.ids.length > 0 &&
    t.ids.length <= 200 &&
    t.ids.every((id) => Object.hasOwn(bank, id)) &&
    Array.isArray(t.sections) &&
    Array.isArray(t.flags) &&
    t.answers &&
    typeof t.answers === 'object' &&
    Number.isInteger(t.started) &&
    typeof t.title === 'string' &&
    ['chapter', 'subject', 'full', 'paper'].includes(t.kind)
  if (
    !d ||
    !Object.hasOwn(exams, d.exam) ||
    typeof d.name !== 'string' ||
    d.name.length > 20 ||
    !Number.isInteger(d.goal) ||
    d.goal < 1 ||
    d.goal > 1000 ||
    !strings(d.completed) ||
    !validChapters(d.customChapters) ||
    !validRevisions(d) ||
    !strings(d.days) ||
    !strings(d.saved) ||
    !Array.isArray(d.sessions) ||
    !d.sessions.every(validTest) ||
    (d.active && !validTest(d.active))
  )
    fail(400, 'Invalid progress data.')
  return d
}
const profile = (u) => ({
  user: { id: String(u._id), email: u.email },
  data: u.data,
  revision: u.revision,
})
const random = () => randomBytes(32).toString('hex')
async function passwordHash(password, salt) {
  return derive(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 })
}
export async function api(req, res, path) {
  try {
    const method = req.method
    if (path === 'api/health' && method === 'GET') {
      const { db } = await database()
      await db.command({ ping: 1 })
      return send(res, 200, { ok: true })
    }
    const isRead = path === 'api/session' && method === 'GET'
    if (!isRead && method !== 'POST') return send(res, 405, { error: 'Method not allowed.' })
    const body = isRead ? null : await input(req)
    const token = req.headers.cookie?.match(/(?:^|;\s*)pp_session=([a-f0-9]{64})(?:;|$)/)?.[1]
    const secure =
      process.env.NODE_ENV === 'production' ||
      req.headers['x-forwarded-proto']?.split(',')[0] === 'https'
    const cookie = (value, age) =>
      res.setHeader(
        'Set-Cookie',
        'pp_session=' +
          value +
          '; Path=/api; Max-Age=' +
          age +
          '; HttpOnly; SameSite=Lax' +
          (secure ? '; Secure' : ''),
      )
    if (isRead && !token) return send(res, 200, { user: null })
    const { sessions, users } = await database()
    if (path === 'api/logout') {
      if (token) await sessions.deleteOne({ _id: tokenHash(token) })
      cookie('', 0)
      return send(res, 200, { user: null })
    }
    async function startSession(user) {
      const fresh = random()
      await sessions.insertOne({
        _id: tokenHash(fresh),
        userId: user._id,
        credentials: user.credentials ?? 0,
        expires: new Date(Date.now() + sessionLife * 1000),
      })
      if (token) await sessions.deleteOne({ _id: tokenHash(token) })
      cookie(fresh)
    }
    if (path === 'api/login' || path === 'api/signup') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        fail(400, 'Enter a valid email address.')
      if (typeof body.password !== 'string' || body.password.length < 8 || body.password.length > 128)
        fail(400, 'Use a password with 8–128 characters.')
      limit('addr:' + (req.socket.remoteAddress || 'unknown'), 150)
      limit('user:' + tokenHash(email), 12)
      let user
      if (path === 'api/signup') {
        const data = validProgress(body.data)
        if (!data.name.trim()) fail(400, 'Enter your name.')
        const salt = random()
        const hash = (await passwordHash(body.password, salt)).toString('hex')
        user = { email, salt, hash, data, revision: 0, created: new Date() }
        try {
          await users.insertOne(user)
        } catch (e) {
          if (e.code === 11000) fail(409, 'This email is already registered. Log in instead.')
          throw e
        }
      } else {
        user = await users.findOne({ email })
        const actual = await passwordHash(body.password, user?.salt || random())
        if (!user || !timingSafeEqual(actual, Buffer.from(user.hash, 'hex')))
          fail(401, 'Incorrect email or password.')
      }
      await startSession(user)
      return send(res, 200, profile(user))
    }
    const session =
      token && (await sessions.findOne({ _id: tokenHash(token), expires: { $gt: new Date() } }))
    // An outstanding login validated with the old password must not outlive a password change.
    const identity = session && {
      _id: session.userId,
      credentials: session.credentials || { $in: [0, null] },
    }
    if (isRead) {
      const user =
        session && (await users.findOne(identity, { projection: { data: 1, revision: 1, email: 1 } }))
      return send(res, 200, user ? profile(user) : { user: null })
    }
    if (!session || body.uid !== String(session.userId))
      fail(401, 'Session changed or expired. Sign in again.')
    if (path === 'api/password') {
      limit('password:' + session.userId, 6)
      const { current, replacement } = body
      if (
        typeof current !== 'string' ||
        current.length > 128 ||
        typeof replacement !== 'string' ||
        replacement.length < 8 ||
        replacement.length > 128
      )
        fail(400, 'Use 8–128 characters for your new password.')
      if (replacement === current) fail(400, 'Choose a different password.')
      const user = await users.findOne(identity, { projection: { salt: 1, hash: 1, credentials: 1 } })
      if (!user) fail(401, 'Sign in again to change your password.')
      const actual = await passwordHash(current, user.salt)
      if (!timingSafeEqual(actual, Buffer.from(user.hash, 'hex')))
        fail(400, 'Current password is incorrect.')
      const salt = random()
      const hash = (await passwordHash(replacement, salt)).toString('hex')
      const changed = await users.updateOne(
        { ...identity, hash: user.hash },
        { $set: { salt, hash }, $inc: { credentials: 1 } },
      )
      if (!changed.matchedCount) fail(409, 'Your password changed. Sign in again.')
      const version = (user.credentials ?? 0) + 1
      await startSession({ _id: user._id, credentials: version })
      await sessions.deleteMany({
        userId: user._id,
        $or: [{ credentials: { $lt: version } }, { credentials: null }],
      })
      return send(res, 200, { ok: true })
    }
    if (path === 'api/progress') {
      if (!Number.isSafeInteger(body.revision)) fail(400, 'Invalid revision.')
      const r = await users.updateOne(
        { ...identity, revision: body.revision },
        { $set: { data: validProgress(body.data), updated: new Date() }, $inc: { revision: 1 } },
      )
      if (!r.matchedCount)
        fail(409, 'Another tab or device has newer progress. Reload before continuing.')
      return send(res, 200, { revision: body.revision + 1 })
    }
    return send(res, 404, { error: 'Unknown endpoint.' })
  } catch (e) {
    const status = Number.isInteger(e.status) && e.status >= 400 && e.status < 500 ? e.status : 503
    send(res, status, {
      error: status === 503 ? 'Database unavailable. Check the server connection and retry.' : e.message,
    })
  }
}
