import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const output = 'dist/pages'
let home = await readFile('index.html', 'utf8')
const posters = { rama: 'previews/panorama.jpg', qin: 'assets/cover.jpg' }

// Keep only public assets. Relative links work both at the domain root and under a repository name.
for (const [id, poster] of Object.entries(posters)) {
  const src = './scenes/' + id + '/'
  const dir = output + '/' + id
  const offline = id + '.html'
  const page = await readFile(src + 'dist/' + offline, 'utf8')
  assert(page.includes('<canvas') && page.includes('<script'), '场景构建不完整 ' + id)
  assert(home.includes(src + offline) && home.includes(src + poster), '请检查首页链接 ' + id)
  await mkdir(dir, { recursive: true })
  await writeFile(dir + '/index.html', page)
  await copyFile(src + poster, dir + '/poster.jpg')
  home = home.replaceAll(src + offline, './' + id + '/')
             .replaceAll(src + poster, './' + id + '/poster.jpg')
}
assert(!home.includes('./scenes/'), '首页还有未处理的场景路径')
await writeFile(output + '/index.html', home)
