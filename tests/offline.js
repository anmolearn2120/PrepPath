import { chromium } from 'playwright'
import { createReadStream } from 'node:fs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const file = resolve(process.argv[2] || 'PrepPath.html')
const local = createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html')
  createReadStream(file).pipe(res)
}).listen(0, '127.0.0.1')
await once(local, 'listening')
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 880 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  const url = 'http://127.0.0.1:' + local.address().port + '/PrepPath.html'
  // Stream the standalone file once per navigation. No API, font or image server is available.
  await page.route('**/*', (route) =>
    route.request().isNavigationRequest() && route.request().url().split('#')[0] === url
      ? route.continue()
      : route.abort(),
  )
  await page.goto(url, { timeout: 90000 })
  console.log('HTML loaded', page.url())
  await page.locator('.hero').waitFor()
  assert.ok(
    await page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)),
  )
  await page.getByText('Previous year papers', { exact: true }).click()
  await page.locator('.testLine .btn').first().click()
  await page.getByRole('button', { name: 'Start test' }).click()
  await page.getByRole('button', { name: 'Questions', exact: true }).click()
  await page.getByRole('button', { name: 'Question 4', exact: true }).click()
  await page.locator('.content img').first().waitFor()
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
  assert.ok(await page.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)))
  await page.locator('.option').nth(1).click()
  await page.locator('.picked').waitFor({ timeout: 5000 })
  console.log('Answer selected')
  await page.reload({ timeout: 90000 })
  await page.locator('.picked').waitFor()
  const button = (name) => page.getByRole('button', { name, exact: true }).last()
  const finish = async () => {
    await button('Submit test').click()
    await button('Confirm submission').click()
    await page.locator('.results').waitFor()
  }
  await finish()
  for (const [year, tier, count] of [
    ['2025', '1', 100],
    ['2024', '2', 100],
  ]) {
    await button('More tests').click()
    await page.getByText('Previous year papers', { exact: true }).click()
    await page.getByLabel('Exam year').selectOption(year)
    await page.getByLabel('Exam tier').selectOption(tier)
    await page.locator('.testLine .btn').first().click()
    await button('Start test').click()
    await page.locator('.questionPanel').waitFor()
    await page.locator('.option').first().click()
    await finish()
    assert.equal(await page.locator('.reviewCard').count(), count)
    assert.equal(await page.locator('.option.correct').count(), count)
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  }
  console.log('Both new CGL tiers load, submit and show all keys offline on mobile')
  assert.deepEqual(errors, [])
  console.log('Offline launch, embedded question diagrams, reload and answer persistence passed')
} finally {
  local.close()
  await browser.close()
}
