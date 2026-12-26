import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'

const browser = await chromium.launch(process.env.CHROME
  ? { executablePath: process.env.CHROME } : { channel: 'chrome' })
const count = Number(process.env.N || 15)
console.log(browser.version())
try {
  for (const rate of [1, 4]) {
    const samples = { original: [], guarded: [] }
    for (let i = 0; i <= count; i++) {
      const order = Object.keys(samples)
      if (i % 2) order.reverse()
      for (const variant of order) {
        const context = await browser.newContext()
        const page = await context.newPage()
        const cdp = await context.newCDPSession(page)
        await cdp.send('Emulation.setCPUThrottlingRate', { rate })
        await page.route('**/*', async route => {
          const path = new URL(route.request().url()).pathname
          const root = 'dist/' + variant
          if (path === '/') return route.fulfill({ path: root + '/index.html' })
          if (!/^\/assets\/[\w-]+\.js$/.test(path)) return route.abort()
          return route.fulfill({ body: await readFile(root + path), contentType: 'text/javascript' })
        })
        await page.goto('http://router.test/')
        await page.waitForFunction(() => window.readyAt > 0)
        if (i) samples[variant].push(await page.evaluate(() => window.readyAt))
        await context.close()
      }
    }
    for (const [variant, times] of Object.entries(samples)) {
      times.sort((a, b) => a - b)
      console.log(rate + 'x CPU slowdown', variant, times[Math.floor(times.length / 2)], 'ms median')
    }
  }
} finally {
  await browser.close()
}
