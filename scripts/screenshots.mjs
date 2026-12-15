// Headless screenshots for a quick visual review. Needs a running dev server.
// Usage: npm run shots            (writes to the system temp folder)
//        npm run shots -- --out=dir
import { mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const args = process.argv.slice(2)
const arg = (name, fallback) => {
  const hit = args.find((value) => value.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : fallback
}

const base = arg('base', 'http://127.0.0.1:5174')
const out = arg('out', path.join(os.tmpdir(), 'maison-nabeul-shots'))
const only = arg('only', '')

const browsers = [
  process.env.BRAVE_PATH,
  'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean)
const executablePath = browsers.find((candidate) => existsSync(candidate))
if (!executablePath) {
  console.error('[shots] no Chromium browser found. Set BRAVE_PATH.')
  process.exit(1)
}

await mkdir(out, { recursive: true })

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-color-profile=srgb'],
})

const shots = [
  { name: 'home-light', path: '/', theme: 'light', width: 1440, height: 960, full: true },
  { name: 'home-dark', path: '/', theme: 'dark', width: 1440, height: 960, full: true },
  { name: 'home-ar', path: '/', theme: 'light', lang: 'ar', width: 1440, height: 960, full: true },
  { name: 'home-mobile', path: '/', theme: 'light', width: 390, height: 844, full: true, mobile: true },
  { name: 'shop-light', path: '/boutique', theme: 'light', width: 1440, height: 960, full: true },
  { name: 'shop-dark', path: '/boutique', theme: 'dark', width: 1440, height: 960, full: true },
  { name: 'shop-ar', path: '/boutique', theme: 'light', lang: 'ar', width: 1440, height: 960, full: true },
  { name: 'shop-mobile', path: '/boutique', theme: 'light', width: 390, height: 844, full: true, mobile: true },
  { name: 'product-light', path: '/boutique/bol-nabeul', theme: 'light', width: 1440, height: 960, full: true },
  { name: 'product-dark', path: '/boutique/bol-nabeul', theme: 'dark', width: 1440, height: 960, full: true },
  { name: 'product-ar', path: '/boutique/bol-nabeul', theme: 'light', lang: 'ar', width: 1440, height: 960, full: true },
  { name: 'product-mobile', path: '/boutique/bol-nabeul', theme: 'light', width: 390, height: 844, full: true, mobile: true },
  { name: 'atelier-light', path: '/atelier', theme: 'light', width: 1440, height: 960, full: true },
  { name: 'atelier-ar', path: '/atelier', theme: 'light', lang: 'ar', width: 1440, height: 960, full: true },
  { name: 'admin-light', path: '/admin', theme: 'light', width: 1440, height: 960, full: false },
  { name: 'missing', path: '/nulle-part', theme: 'light', width: 1440, height: 960, full: false },
]

const list = only ? shots.filter((shot) => only.split(',').includes(shot.name)) : shots
const errors = []

for (const shot of list) {
  const page = await browser.newPage()
  await page.setViewport({
    width: shot.width,
    height: shot.height,
    deviceScaleFactor: 1,
    isMobile: Boolean(shot.mobile),
    hasTouch: Boolean(shot.mobile),
  })
  await page.emulateMediaFeatures([
    { name: 'prefers-reduced-motion', value: 'no-preference' },
    { name: 'prefers-color-scheme', value: shot.theme },
  ])
  await page.evaluateOnNewDocument(
    (theme, lang) => {
      try {
        window.localStorage.setItem('maison-nabeul.theme', theme)
        window.localStorage.setItem('maison-nabeul.motion', 'on')
        window.localStorage.setItem('maison-nabeul.lang', lang)
      } catch {
        /* ignore */
      }
    },
    shot.theme,
    shot.lang ?? 'fr',
  )
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${shot.name}: ${message.text()}`)
  })
  page.on('pageerror', (error) => errors.push(`${shot.name}: ${error.message}`))

  await page.goto(base + shot.path, { waitUntil: 'networkidle0', timeout: 30000 })
  // Let entrance animations settle and lazy images load.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 70))
    }
    window.scrollTo(0, 0)
  })
  await new Promise((resolve) => setTimeout(resolve, 1400))

  await page.screenshot({ path: path.join(out, `${shot.name}.png`), fullPage: shot.full })
  console.log(`[shots] ${shot.name}.png`)
  await page.close()
}

await browser.close()
if (errors.length > 0) {
  console.error('[shots] console errors:')
  for (const line of errors) console.error('  ' + line)
  process.exitCode = 1
} else {
  console.log('[shots] no console errors')
}
