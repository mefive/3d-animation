import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const output=fileURLToPath(new URL('../test-output/',import.meta.url))
await mkdir(output,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 page.setDefaultTimeout(5000)
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto(new URL('../rama.html',import.meta.url).href)
 for(const [n,button] of [['map','#map'],['london','#landmarks button:nth-child(3)'],['hall','#interact'],['boat','[data-mode=boat]'],['phase','#conditions'],['return','#apply']]){
   await page.tap(button)
   await page.waitForTimeout(490)
   await page.screenshot({path:output+'t'+n+'.jpg',quality:92})
   assert.deepEqual(errors,[])
 }
 console.log('PASS')
}finally{await browser.close()}
