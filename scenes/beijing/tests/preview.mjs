import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--enable-webgl']})
try{
 const page=await browser.newPage({offline:true,viewport:{width:1472,height:852}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(new URL('../beijing-1951-v5.html#test',import.meta.url).href)
 await page.waitForFunction(()=>!!window.sample)
 await page.keyboard.press('h')
 for(const [id,m,t] of [['front','walk',.37],['ride','walk',.63],['bridge','walk',.92],['arch',0,0],['mid','axis',.395],['west',23],['lane',10],['wall','wall',.64],['south',26],['de',22],['side',32],['xuan',25],['huge','city']]){
  const stats=await page.evaluate(([m,t])=>window.sample(m,t),[m,t])
  console.log(id,stats.life,stats.triangles,stats.calls)
  await page.waitForTimeout(140)
  await page.screenshot({path:'test-output/v5/new-'+id+'.jpg',quality:95})
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
