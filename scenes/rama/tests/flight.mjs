import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
const output=fileURLToPath(new URL('../test-output/',import.meta.url))
const layout=process.argv[2]?.split('x').map(Number)
if(layout?.length===2)process.argv.splice(2,1)
const [w,h]=layout?.length===2?layout:[1240,775]
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:w,height:h}})
 const errors=[]
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 page.on('pageerror',err=>errors.push(String(err)))
 await mkdir(output,{recursive:true})
 await page.goto(new URL('../rama.html#test',import.meta.url).href)
 console.log(await page.evaluate(()=>{let gl=document.querySelector('canvas').getContext('webgl2');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}))
 for(let t of (process.argv.length>2?process.argv.slice(2):[-1,42,22,10,34,49])){
  await page.evaluate(t=>window.inspectFlight(+t),t)
  if(+t===42)await page.keyboard.press('h')
  await page.waitForTimeout(720)
  assert.deepEqual(errors,[])
  assert.equal(await page.locator('#err').isVisible(),false)
  await page.screenshot({path:output+(w!==1240?w+'-':'')+t+'.jpg',quality:96})
  console.log('frame',t)
 }
}finally{await browser.close()}
