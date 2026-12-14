import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const output=fileURLToPath(new URL('../test-output/',import.meta.url))
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1100,height:690}})
 const errors=[]
 page.setDefaultTimeout(5000)
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 await page.goto(new URL('../rama.html',import.meta.url).href)
 await mkdir(output,{recursive:true})
 async function snap(n){
   await page.waitForTimeout(480)
   await page.screenshot({path:output+'e'+n+'.jpg',quality:92})
   assert.deepEqual(errors,[])
   assert.equal(await page.isVisible('#err'),false)
 }
 async function go(n){
   await page.keyboard.press('m')
   await page.locator('#landmarks button').nth(n).click()
   await snap(n)
   const expected=['中央轮毂','北部平原','伦敦','巴黎','北京','东京','罗马','莫斯科','纽约岛','圆柱海','南方巨崖','南部平原','南极尖锥','中轴线','全息档案馆']
   assert.equal(await page.innerText('#location'),expected[n])
   console.log(n,await page.locator('#location').innerText(),await page.locator('#numbers').innerText())
 }
 if(process.argv.length>2){for(let n of process.argv.slice(2))await go(+n)}
 else{
 await page.click('#map');await snap('map');await page.keyboard.press('Escape')
 for(let n of [2,14,9,10,11,12,13,8,1,0,3,4,5,6,7])await go(n)
 await page.keyboard.press('x');await snap('inspect')
 await page.keyboard.down('w');await page.waitForTimeout(800);await page.keyboard.up('w')
 await page.keyboard.press('Space');await snap('jump')
 await go(9)
 await page.keyboard.press('t');await snap('settings')
 await page.locator('#ticks button').nth(2).click();await page.click('#apply');await snap('storm')
 await page.keyboard.press('t');await page.locator('#ticks button').nth(0).click();await page.click('#apply');await snap('ice')
 await page.click('#audio');await page.keyboard.press('t');await page.click('#defaults');await page.click('#apply')
 await go(2);await page.click('#interact');await snap('archive')
 await page.keyboard.press('x');await snap('hologram')
 await go(0);await page.keyboard.press('x');await snap('stairs')
 assert.equal(await page.innerText('#location'),'诸神阶梯')
 await page.keyboard.down('Shift');await page.keyboard.down('w');await page.waitForTimeout(10500)
 await page.keyboard.up('w');await page.keyboard.up('Shift');await snap('bottom')
 assert.equal(await page.innerText('#location'),'北部平原')
 await page.keyboard.press('t')
 await page.locator('#period').fill('480')
 await page.locator('#air').fill('0.7')
 await page.click('#cycle')
 await page.click('#apply')
 await page.waitForTimeout(540)
 assert.match(await page.innerText('#numbers'),/0.14 g/)
 await page.keyboard.press('t')
 assert.ok(+(await page.locator('#phase').inputValue())>0)
 await page.click('#defaults');await page.click('#apply')
 await go(9);await page.keyboard.down('Shift');await page.keyboard.down('w')
 await page.waitForTimeout(4400)
 await page.keyboard.up('w');await page.keyboard.up('Shift')
 await snap('landing')
 assert.match(await page.innerText('#interact'),/登上纽约岛/)
 await page.click('#interact');await page.waitForTimeout(500)
 assert.equal(await page.innerText('#location'),'纽约岛')
 await page.click('#back');await page.click('#home')
 assert.deepEqual(errors,[])
 console.log('PASS')
 }
}finally{await browser.close()}
