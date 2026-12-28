import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
const root = process.env.TEST_URL || 'http://127.0.0.1:3100'
if (!['127.0.0.1', 'localhost'].includes(new URL(root).hostname))
  throw Error('Use a local server with an isolated test database')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const email = randomUUID() + '@example.test',
  password = randomUUID()
const locate = (s) => page.locator(s)
const btn = (name) => page.getByRole('button', { name, exact: true }).first()
const synced = async () => {
  await page.waitForTimeout(150)
  await page.waitForLoadState('networkidle')
  assert.equal(await locate('.error').count(), 0)
}
const session = async () => await (await page.request.get(root + '/api/session')).json()
async function auth(signup = false, pw = password) {
  await btn(signup ? 'Sign up' : 'Log in').click()
  if (signup) await locate('input[name=name]').fill('Mira')
  await locate('input[name=email]').fill(email)
  await locate('input[name=password]').fill(pw)
  if (process.env.SHOTS && signup) await page.screenshot({ path: process.env.SHOTS + '/signup.png' })
  await locate('.authForm button.btn').click()
}
try {
  await page.goto(root)
  await btn('Open menu').click()
  await locate('nav button').filter({ hasText: 'Syllabus' }).click()
  await locate('.accordionTitle').first().click()
  await locate('.topic input').first().check()
  await auth(true)
  await btn('Account settings').waitFor()
  await synced()
  const profile = await session()
  assert.equal(profile.data.name, 'Mira')
  assert.equal(profile.data.completed.length, 1)
  assert.equal(profile.user.email, email)
  assert.equal(profile.hash, undefined)
  const cookie = (await page.context().cookies()).find((c) => c.name === 'pp_session')
  assert.ok(cookie.httpOnly)
  assert.equal(await page.evaluate(() => localStorage.getItem('prepPath.v1')), null)
  await btn('Start mock test').click()
  await locate('.setButtons').first().locator('button').nth(2).click()
  await btn('Start test').click()
  await locate('button.option').first().click()
  await btn('Save & next').click()
  await synced()
  const attempt = (await session()).data.active
  assert.equal(attempt.number, 3)
  assert.equal(attempt.ids.length, 25)
  assert.equal(attempt.index, 1)
  await page.reload()
  await locate('.questionPanel').waitFor()
  await page.getByRole('button', { name: 'Submit test', exact: true }).last().click()
  await btn('Confirm submission').click()
  await locate('.analysis').waitFor()
  await synced()
  const result = await session()
  assert.equal(result.data.sessions.length, 1)
  assert.equal(result.data.active, null)
  const post = (path, data) =>
    page.request.post(root + '/api/' + path, { headers: { 'X-PrepPath': '1' }, data })
  assert.equal(
    (
      await post('progress', { data: profile.data, uid: profile.user.id, revision: profile.revision })
    ).status(),
    409,
  )
  assert.equal(
    (
      await post('progress', { data: profile.data, uid: randomUUID(), revision: result.revision })
    ).status(),
    401,
  )
  await btn('Account settings').click()
  await btn('Log out').click()
  await btn('Sign up').waitFor()
  assert.equal((await session()).user, null)
  assert.equal(
    (
      await post('progress', { data: profile.data, uid: profile.user.id, revision: result.revision })
    ).status(),
    401,
  )
  assert.equal((await page.request.post(root + '/api/signup', { data: {} })).status(), 403)
  await auth(false, randomUUID())
  await locate('.authForm .error').waitFor()
  await locate('input[name=password]').fill(password)
  await locate('.authForm button.btn').click()
  await btn('Account settings').waitFor()
  assert.equal((await session()).data.sessions[0].end, result.data.sessions[0].end)
  await locate('.historyRow').first().click()
  await locate('.analysis').waitFor()
  assert.equal(await locate('.reviewCard').count(), 25)
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage.getItem('prepPath.v1')).sessions.length),
    0,
  )
  const separate = await browser.newContext()
  const signup = await separate.request.post(root + '/api/signup', {
    headers: { 'X-PrepPath': '1' },
    data: { email: randomUUID() + '@example.test', password, data: profile.data },
  })
  assert.equal(signup.status(), 200)
  const other = await signup.json()
  assert.notEqual(other.user.id, result.user.id)
  assert.equal(other.data.sessions.length, 0)
  assert.equal(
    (
      await separate.request.post(root + '/api/progress', {
        headers: { 'X-PrepPath': '1' },
        data: { uid: result.user.id, data: profile.data, revision: other.revision },
      })
    ).status(),
    401,
  )
  assert.equal(
    (await post('signup', { email: email.toUpperCase(), password, data: profile.data })).status(),
    409,
  )
  assert.deepEqual(errors, [])
  console.log(
    'Signup, guest migration, isolated accounts, protected session, mock resume, analysis persistence, logout, bad password, login and stale-write checks passed',
  )
} catch (e) {
  console.log('Browser errors', errors, await locate('.error').allTextContents())
  throw e
} finally {
  await browser.close()
}
