import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { chromium } from 'playwright'

const root = process.env.TEST_URL || 'http://127.0.0.1:3100'
if (!['localhost', '127.0.0.1'].includes(new URL(root).hostname))
  throw Error('Use an isolated local test database')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ viewport: { width: 1320, height: 820 } })
page.setDefaultTimeout(45000)
const other = await browser.newContext()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const button = (name, scope = page) => scope.getByRole('button', { name, exact: true })
const get = (s) => page.locator(s)
const click = (name) => button(name).click()
const photo = async (name) => {
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
}
const profile = async (client = page) => await (await client.request.get(root + '/api/session')).json()
const post = (client, path, data) =>
  client.request.post(root + '/api/' + path, { headers: { 'X-PrepPath': '1' }, data })
const local = () => page.evaluate(() => JSON.parse(localStorage.getItem('prepPath.v1')))
const dialog = get('[role=dialog]')
const personal = get('.topic').filter({ has: get('.personalTag') })
const email = randomUUID() + '@example.test',
  password = randomUUID(),
  replacement = randomUUID()
const nav = (name) => get('nav button').filter({ hasText: name }).click()
const sync = async (fn) => {
  const res = page.waitForResponse((r) => r.url().endsWith('/api/progress'))
  await fn()
  assert.equal((await res).status(), 200)
}
const fits = async () => {
  assert.ok(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth + 1 &&
        document.documentElement.scrollHeight <= innerHeight + 1,
    ),
  )
  assert.ok(await get('.cbtActions').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
}
try {
  await page.goto(root)
  await click('Switch to dark mode')
  await page.reload()
  await button('Switch to light mode').waitFor()
  assert.equal(await get('html').getAttribute('data-theme'), 'dark')
  await photo('dashboardDark')
  await click('View syllabus')
  await get('.accordionTitle').first().click()
  const oldCount = await get('.topic').count()
  await click('Add chapter')
  const name = get('.chapterForm input')
  await name.fill('  ')
  await button('Add chapter', dialog).click()
  await get('.chapterForm [role=alert]').waitFor()
  await name.fill((await get('.topic strong').first().innerText()).toUpperCase())
  await button('Add chapter', dialog).click()
  assert.match(await get('.chapterForm [role=alert]').innerText(), /already exists/)
  await name.fill('  Extra   maths  ')
  await name.press('Enter')
  await personal.waitFor()
  assert.equal(await personal.locator('strong').innerText(), 'Extra maths')
  assert.equal(await get('.topic').count(), oldCount + 1)
  assert.equal(await personal.getByText('Practice').count(), 0)
  await click('Tier II')
  await get('.accordionTitle').first().click()
  assert.equal(await personal.count(), 0)
  await page.reload()
  await get('.accordionTitle').first().click()
  await personal.waitFor()
  assert.equal((await local()).customChapters.length, 1)
  await click('Sign up')
  assert.equal(await get('input[name=migrate]').isChecked(), true)
  await get('input[name=name]').fill('Riya')
  await get('input[name=email]').fill(email)
  await get('input[name=password]').fill(password)
  await get('.authForm button.btn').click()
  await button('Account settings').waitFor()
  const initial = await profile()
  assert.equal(initial.data.customChapters.length, 1)
  await nav('Subjects')
  await get('.subjectCard').first().click()
  await sync(() => personal.locator('input').check())
  const id = initial.data.customChapters[0].id
  await click('Rename Extra maths')
  await name.fill('Remainder theorem practice')
  await sync(() => click('Save changes'))
  const revised = await profile()
  assert.ok(revised.data.completed[0].endsWith('/' + id))
  assert.equal(revised.data.customChapters[0].id, id)
  await page.reload()
  await get('.subjectCard').first().click()
  await personal.waitFor()
  assert.equal(await personal.locator('input').isChecked(), true)
  await personal.scrollIntoViewIfNeeded()
  await photo('personalChapter')
  const badChapter = { ...revised.data.customChapters[0], stage: 'Invalid stage' }
  assert.equal(
    (
      await post(page, 'progress', {
        data: { ...revised.data, customChapters: [badChapter] },
        uid: revised.user.id,
        revision: revised.revision,
      })
    ).status(),
    400,
  )
  console.log('Dark theme, personal syllabus, guest transfer, renaming and persisted progress passed')
  assert.equal((await post(other, 'login', { email, password })).status(), 200)
  assert.equal((await profile(other)).data.customChapters[0].name, 'Remainder theorem practice')
  await click('Account settings')
  await get('[role=switch]').uncheck()
  await click('Change password')
  await get('input[name=current]').fill(randomUUID())
  await get('input[name=replacement]').fill(replacement)
  await get('input[name=repeat]').fill(randomUUID())
  await click('Update password')
  assert.match(await dialog.getByRole('alert').innerText(), /do not match/)
  await get('input[name=repeat]').fill(replacement)
  await click('Update password')
  await dialog.getByText('Current password is incorrect.').waitFor()
  assert.equal((await profile(other)).user.email, email)
  await get('input[name=current]').fill(password)
  await click('Update password')
  await click('Done')
  assert.equal((await profile(other)).user, null)
  assert.equal((await post(other, 'login', { email, password })).status(), 401)
  assert.equal((await post(other, 'login', { email, password: replacement })).status(), 200)
  assert.deepEqual((await profile(other)).data, revised.data)
  assert.equal((await profile()).user.email, email)
  await click('Remove Remainder theorem practice')
  await click('Cancel')
  assert.equal(await personal.count(), 1)
  await click('Remove Remainder theorem practice')
  await sync(() => click('Remove chapter'))
  assert.deepEqual((await profile()).data.customChapters, [])
  assert.deepEqual((await profile()).data.completed, [])
  console.log('Password validation, session revocation, account continuity and chapter removal passed')
  await nav('Dashboard')
  await page.getByText('Full-length mocks', { exact: true }).click()
  await get('.testLine .btn').first().click()
  await click('Start test')
  await get('.cbtScroll').waitFor()
  await fits()
  await photo('exam')
  await click('Instructions')
  await click('Back to test')
  await click('Question paper')
  assert.equal(await get('.cbtPreview').count(), 25)
  await click('Close')
  await click('Increase question size')
  await click('Decrease question size')
  await click('Mark for Review & Next')
  await get('.option').first().click()
  await click('Mark for Review & Next')
  await get('.option').nth(1).click()
  await click('Save & next')
  for (const [i, status] of ['marked', 'both', 'answered', 'blank', 'fresh'].entries()) {
    assert.match(await button('Question ' + (i + 1)).getAttribute('class'), new RegExp(status))
  }
  await click('Question 2')
  await click('Clear response')
  await click('Remove review mark')
  assert.match(await button('Question 2').getAttribute('class'), /blank/)
  await click('Switch to dark mode')
  await photo('examDark')
  for (const width of [950, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 760 })
    await fits()
  }
  await click('Questions')
  await photo('palette')
  await click('Question 5')
  await get('.cbtSide').waitFor({ state: 'hidden' })
  await photo('mobileDark')
  await click('Submit test')
  await click('Confirm submission')
  await get('.analysis').waitFor()
  assert.equal(await get('.reviewCard').count(), 100)
  await photo('resultsDark')
  assert.deepEqual(errors, [])
  console.log('CBT controls, question paper, five states, desktop/mobile layouts and review passed')
} catch (error) {
  console.error(errors)
  await photo('featureError')
  throw error
} finally {
  await browser.close()
}
