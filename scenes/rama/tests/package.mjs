import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'

const root = resolve(import.meta.dirname, '..')
const { name, version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
const base = join(root, 'artifacts', name.replace(/^@/, '').replace('/', '-') + '-' + version)
const dir = await mkdtemp(join(tmpdir(), 'rama-consumer-'))
let browser
try {
  execFileSync('unzip', ['-q', base + '.zip'], { cwd: dir })
  assert.deepEqual(await readdir(dir), ['rama.html'])
  const html = await readFile(join(dir, 'rama.html'))
  assert.deepEqual(html, await readFile(join(root, 'rama.html')))
  await writeFile(join(dir, 'package.json'), '{"private":true,"type":"module"}')
  execFileSync('npm', ['install', '--offline', '--ignore-scripts', '--no-audit', '--no-fund',
    '--cache', join(dir, 'cache'), base + '.tgz'], { cwd: dir, stdio: 'inherit' })
  const pkg = join(dir, 'node_modules', name)
  assert.deepEqual((await readdir(pkg)).sort(), ['README.md', 'embed.d.ts', 'embed.js', 'package.json', 'rama.html'])
  assert.deepEqual(html, await readFile(join(pkg, 'rama.html')))
  await writeFile(join(dir, 'consumer.mjs'), `
    import {sceneUrl, mountRama} from '${name}'
    import assert from 'node:assert/strict'
    assert.equal(typeof mountRama, 'function')
    assert.equal(sceneUrl, import.meta.resolve('${name}/rama.html'))
    assert.equal(sceneUrl, import.meta.resolve('${name}/index.html'))
  `)
  execFileSync(process.execPath, ['consumer.mjs'], { cwd: dir, stdio: 'inherit' })

  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true, args: ['--enable-webgl']
  })
  const page = await browser.newPage()
  page.setDefaultTimeout(7000)
  const errors = []
  page.on('pageerror', err => errors.push(err.message))
  async function verify(view) {
    await view.locator('#chapters').waitFor()
    assert.equal(await view.locator('#chapters button:visible').count(), 3)
    await view.locator('#explore').click()
    await view.locator('#advance').click()
    await view.locator('#storybar').waitFor()
    assert.equal(await view.locator('#err').isVisible(), false)
    assert.deepEqual(errors, [])
  }
  await page.goto(pathToFileURL(join(dir, 'rama.html')).href)
  await verify(page)
  // Serve only the installed files to a simulated host, with all other requests blocked.
  const host = 'https://consumer.invalid/'
  const files = new Map([
    [host, ['text/html', '<main style="height:90vh"></main><script type="module">import {mountRama} from "./pkg/embed.js"; mountRama(document.querySelector("main"));</script>']],
    [host+'pkg/embed.js', ['text/javascript', await readFile(join(pkg, 'embed.js'))]],
    [host+'pkg/rama.html', ['text/html', html]]
  ])
  await page.route('**/*', route => {
    const file = files.get(route.request().url())
    if (!file) return route.abort()
    return route.fulfill({ contentType: file[0]+'; charset=utf-8', body: file[1] })
  })
  await page.goto(host)
  await verify(page.frameLocator('iframe[allowfullscreen]'))
  console.log('PASS: standalone ZIP, offline npm install, package exports and embedded scene')
} finally {
  await browser?.close()
  await rm(dir, {recursive:true, force:true})
}
