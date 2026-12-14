import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const output=fileURLToPath(new URL('../test-output/',import.meta.url))
await mkdir(output,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-webgl']})
try{
 for(const [width,height] of [[1440,900],[390,844],[844,390],[320,568],[1024,768]]){
   const touch=width<1000
   const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
   const errors=[]
   page.on('pageerror',e=>errors.push(String(e)))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.setDefaultTimeout(5000)
   const press=sel=>touch?page.tap(sel):page.click(sel)
   const shot=async tag=>{
     await page.waitForTimeout(570)
     await page.screenshot({path:output+'ch'+width+tag+'.jpg',quality:95})
     assert.deepEqual(errors,[])
   }
   await page.goto(new URL('../rama.html#test',import.meta.url).href)
   await shot('home')
   assert.equal(await page.locator('#chapters button:visible').count(),3)
   assert.ok(!await page.isVisible('#stops'))
   await press('#start')
   assert.ok(await page.isVisible('#stops'))
   await page.evaluate(()=>window.inspectFlight(48.6))
   await press('#play')
   await page.waitForSelector('#continue')
   await shot('arrival')
   await press('#continue')
   await page.waitForSelector('#advance')
   await shot('explore')
   await press('#advance')
   await page.waitForSelector('#storybar')
   await shot('story')
   assert.ok(!await page.isVisible('#interact'))
   await press('#storyPlay')
   const saved=+await page.inputValue('#progress')
   assert.ok(saved>0&&saved<1)
   await page.waitForTimeout(100)
   assert.equal(+await page.inputValue('#progress'),saved)
   await page.locator('#progress').fill('6.96')
   await press('#storyPlay')
   await page.waitForSelector('#finish')
   await shot('end')
   await press('#restart')
   await page.waitForSelector('#finish',{state:'hidden'})
   await press('#storyHome')
   await press('#explore')
   assert.equal(await page.innerText('#chapterName'),'第二章 · 探索罗摩')
   await press('#brand')
   await press('#awaken')
   assert.equal(await page.innerText('#chapterName'),'第三章 · 罗摩苏醒')
   await page.locator('#progress').fill('7')
   await press('#finish')
   assert.ok(await page.isVisible('#chapters'))
   assert.deepEqual(errors,[])
   console.log(width,height,'PASS')
   await page.close()
 }
} finally {await browser.close()}
