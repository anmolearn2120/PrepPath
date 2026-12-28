import { chromium } from 'playwright'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'
import { begin, makeMock, finish, papers, initial } from '../src/engine.js'

const root = process.env.TEST_URL || 'http://127.0.0.1:3100'
if (!['127.0.0.1', 'localhost'].includes(new URL(root).hostname))
  throw Error('Use an isolated local database')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage({ viewport: { width: 1380, height: 960 } })
page.setDefaultTimeout(60000)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const get = (s) => page.locator(s)
const button = (name) => page.getByRole('button', { name, exact: true })
const click = (name) => button(name).click()
const nav = async (text) => {
  if (page.viewportSize().width <= 940) await click('Open menu')
  await get('nav button').filter({ hasText: text }).click()
}
const snap = async (name) => {
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '/' + name + '.png' })
}
const session = async () => await (await page.request.get(root + '/api/session')).json()
const sync = async (action) => {
  const sent = page.waitForResponse((r) => r.url().endsWith('/api/progress'))
  await action()
  assert.equal((await sent).status(), 200)
}
const data = () => page.evaluate(() => JSON.parse(localStorage.getItem('prepPath.v1')))
const fit = async () =>
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    String(page.viewportSize().width),
  )
const query = page.getByLabel('Search chapters')
const metrics = get('.revisionMetrics .metric b')
const first = get('.revisionRow').first()
const count = async (n) => assert.equal(await first.locator('output').innerText(), String(n))
const customId = 'custom-' + '2'.repeat(32)
const chapter = {
  id: customId,
  name: 'Practice notes',
  exam: initial.exam,
  stage: 'Tier I',
  subject: 'q',
}
const key = 'SSC CGL/Tier I/q/' + customId
try {
  await page.goto(root)
  await get('.hero').waitFor()
  const past = Object.keys(papers).find(
    (id) => papers[id].full && !papers[id].similar && papers[id].exam === initial.exam,
  )
  const completed = (kind, i) => {
    const started = Date.now() - 100000 * i
    return finish(
      begin(makeMock(initial.exam, { kind, ...(kind === 'paper' ? { pid: past } : {}) }), started),
      started + 50000,
    )
  }
  const sessions = [completed('full', 1), completed('paper', 2), completed('paper', 3)]
  await page.evaluate((d) => localStorage.setItem('prepPath.v1', JSON.stringify(d)), {
    ...initial,
    completed: ['SSC CGL/Tier I/g/4'],
    customChapters: [chapter],
    sessions,
  })
  await page.reload()
  await nav('Syllabus')
  await get('.accordionTitle').filter({ hasText: 'General Awareness' }).click()
  await get('.studyHeading').filter({ hasText: 'Physics' }).click()
  const physics = get('.studyUnit').filter({ hasText: 'Units, measurements' })
  assert.equal(await physics.locator('input:checked').count(), 13)
  await query.fill('isotopes')
  assert.equal(await get('.topic').count(), 1)
  await get('.topic input').uncheck()
  await click('Clear filters')
  await get('.accordionTitle').first().click()
  await query.fill('compound interest')
  await get('.topic input').first().check()
  await get('.unitPractice button').first().click()
  await button('Start test').waitFor()
  await click('Cancel')
  await nav('Revision')
  assert.deepEqual(await metrics.allInnerTexts(), ['0 / 284', '0', '1', '2'])
  await get('.revisionMetrics button').last().click()
  assert.equal(await get('.revisionAttempt').count(), 2)
  await click('Close')
  await first.locator('input').check()
  await count(1)
  await click('Increase revisions for Practice notes')
  await click('Increase revisions for Practice notes')
  await count(3)
  await click('Decrease revisions for Practice notes')
  await count(2)
  await first.locator('input').click()
  await click('Cancel')
  await count(2)
  assert.equal((await data()).completed.includes(key), false)
  await click('Tier II')
  assert.equal(await metrics.nth(1).innerText(), '0')
  await click('Tier I')
  await count(2)
  await query.fill('compound interest')
  await first.locator('input').check()
  await click('Clear filters')
  await get('.subjectChoice').filter({ hasText: 'General Awareness' }).click()
  await query.fill('magnetism')
  await first.locator('input').check()
  await click('Clear filters')
  await get('.studyHeading').filter({ hasText: 'Physics' }).click()
  await get('.studyHeading').filter({ hasText: 'Ancient History' }).click()
  await snap('revision')
  await page.getByLabel('Chapter status').selectOption('done')
  assert.equal(await get('.revisionRow').count(), 1)
  assert.deepEqual(await metrics.allInnerTexts(), ['3 / 284', '4', '1', '2'])
  await page.reload()
  await count(2)
  console.log(
    'Legacy completion, group search, mock links, counts, tiers, filters and local persistence passed',
  )
  await click('Sign up')
  await get('input[name=name]').fill('Test')
  await get('input[name=email]').fill(randomUUID() + '@example.test')
  await get('input[name=password]').fill(randomUUID())
  await get('.authForm .btn').click()
  await button('Account settings').waitFor()
  const migrated = await session()
  assert.equal(migrated.data.revisions[key], 2)
  await nav('Revision')
  await sync(() => click('Increase revisions for Practice notes'))
  assert.equal((await session()).data.revisions[key], 3)
  await click('Switch to dark mode')
  for (const width of [1280, 1024, 945, 850, 768, 600, 390, 320]) {
    await page.setViewportSize({ width, height: 850 })
    await fit()
    if (width === 390) await snap('revisionMobile')
  }
  await get('.revisionSubjects select').selectOption('g')
  await query.fill('magnetism')
  await count(1)
  await sync(() => first.locator('input').uncheck())
  await count(0)
  assert.ok(await first.locator('button').first().isDisabled())
  await get('.revisionSubjects select').selectOption('q')
  await first.locator('input').click()
  await sync(() => click('Reset count'))
  await count(0)
  await sync(() => first.locator('input').check())
  await nav('Syllabus')
  await get('.accordionTitle').first().click()
  await click('Remove Practice notes')
  await sync(() => click('Remove chapter'))
  const saved = await session()
  assert.equal(saved.data.revisions[key], undefined)
  assert.equal(saved.data.revisions['SSC CGL/Tier I/q/ci'], 1)
  const invalid = await page.request.post(root + '/api/progress', {
    headers: { 'X-PrepPath': '1' },
    data: {
      uid: saved.user.id,
      revision: saved.revision,
      data: { ...saved.data, revisions: { 'SSC CGL/Tier I/q/ci': -2 } },
    },
  })
  assert.equal(invalid.status(), 400)
  await page.reload()
  await nav('Revision')
  assert.equal(await metrics.nth(1).innerText(), '1')
  assert.deepEqual(errors, [])
  console.log(
    'MongoDB sync, account migration, dark/mobile, reset protection, custom removal and invalid counts passed',
  )
} catch (e) {
  console.error(errors)
  await snap('revisionFailure')
  throw e
} finally {
  await browser.close()
}
