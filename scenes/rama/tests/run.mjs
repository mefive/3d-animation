import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(new URL('../rama.html',import.meta.url).href)
 await page.waitForTimeout(800)
 await page.click('#start')
 await page.evaluate(()=>{window.frameTimes=[];let then=performance.now();requestAnimationFrame(function sample(t){frameTimes.push(t-then);then=t;requestAnimationFrame(sample)})})
 for(let i=0;i<11;i++){
   await page.waitForTimeout(5000)
   const data=await page.evaluate(()=>{let s=window.frameTimes.splice(0)
    return {fps:Math.round(s.length*1000/s.reduce((a,b)=>a+b,0)),ms95:s.sort((a,b)=>a-b)[Math.floor(s.length*.95)],resolution:document.querySelector('canvas').width,chapter:document.querySelector('.active').innerText,play:document.querySelector('#play').title}
   })
   console.log(data)
 }
 assert.equal(await page.locator('#play').getAttribute('title'),'重新航行')
 await page.keyboard.press('g');await page.keyboard.down('w');await page.waitForTimeout(1100);await page.keyboard.up('w')
 assert.equal(await page.innerText('#vehicles .on'),'自由飞行')
 console.log(await page.locator('#numbers').textContent())
 await page.keyboard.press('l');await page.keyboard.press('g')
 await page.keyboard.press('2');await page.keyboard.press('Space')
 assert.match(await page.locator('#play').getAttribute('title'),/继续/)
 await page.click('#help');assert.ok(await page.locator('#guide').isVisible())
 await page.keyboard.press('Escape');await page.click('#home');await page.click('#direct')
 await page.keyboard.press('h');assert.ok(await page.locator('#ui.hidden').count())
 await page.keyboard.press('h');await page.click('#audio');await page.waitForTimeout(380);await page.click('#audio')
 await page.keyboard.press('m');assert.ok(await page.isVisible('#atlas'))
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('#err').isVisible(),false)
 assert.deepEqual(errors,[])
 console.log('PASS')
}finally{await browser.close()}
