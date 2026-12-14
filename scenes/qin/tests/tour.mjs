import {chromium} from 'playwright-core'
import {strict as assert} from 'node:assert'
import {shots} from '../src/route.js'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:740,height:414},hasTouch:true,isMobile:true,offline:true})
 const errors=[]
 page.on('pageerror',error=>errors.push(error))
 await page.goto(new URL('../qin.html',import.meta.url).href)
 await page.tap('#enter')
 for(let i=0;i<shots.length;i++){
   await page.waitForFunction(name=>document.getElementById('place').textContent===name,shots[i][0],{timeout:60000})
   console.log(new Date().toISOString(),shots[i][0])
   assert.equal(await page.locator('body.flat').count(),0)
 }
 await page.waitForSelector('body.free',{state:'attached',timeout:60000})
 assert.equal(await page.locator('body.flat').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS tour')
}finally{await browser.close()}
