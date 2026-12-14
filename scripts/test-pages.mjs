import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
const prefix = 'https://example.org/sci-fi-scenes/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--enable-unsafe-swiftshader']
})
await mkdir('test-output', { recursive: true })
try {
  for (const [width, height] of [[1280,800],[390,844]]) {
    const page = await browser.newPage({ viewport:{width,height}, hasTouch:width<600, isMobile:width<600 })
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    await page.route('**/*',route=>{
      const url = route.request().url()
      const file = url.slice(prefix.length)
      if(!url.startsWith(prefix) || !/^(?:(rama|qin)\/(poster\.jpg)?)?$/.test(file)) {
        errors.push(url)
        return route.abort()
      }
      return route.fulfill({ path: 'dist/pages/'+file+(file.endsWith('.jpg')?'':'index.html') })
    })
    for(const slug of ['rama','qin']) {
      await page.goto(prefix)
      assert(await page.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)))
      if(slug==='rama')await page.screenshot({path:'test-output/site-'+width+'.jpg',quality:88})
      await page.locator('a[href="./'+slug+'/"]').click()
      await page.waitForURL(prefix+slug+'/')
      assert.match(await page.title(),slug==='rama'?/罗摩|RAMA/i:/秦始皇陵/)
      if(slug==='qin')await page.locator('#enter').waitFor({state:'visible'})
    }
    assert.deepEqual(errors,[])
    console.log('PASS', width, '首页、海报和两个场景入口')
    await page.close()
  }
} finally {
  await browser.close()
}
