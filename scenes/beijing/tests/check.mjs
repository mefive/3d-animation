import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
await mkdir('test-output/v5',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--enable-webgl']})
try{
for(let w of [1366,390,942]){
 let page=await browser.newPage({viewport:{width:w,height:w===390?844:w===942?940:840},deviceScaleFactor:w===942?2:1,offline:true,hasTouch:w===390})
 let errors=[]
 page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,700));if(m.type()==='error')errors.push(m.text())})
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 const start=Date.now()
 await page.goto(new URL('../beijing-1951-v5.html#test',import.meta.url).href)
 await page.waitForFunction(()=>!!window.sample,null,{timeout:30000})
 console.log('loaded',w,Date.now()-start)
 assert.deepEqual(errors,[])
 assert.equal(await page.locator('#zoom,#plus,#minus,#up,#down').count(),0)
 const speed=()=>page.evaluate(()=>window.sample().moveSpeed)
 assert.equal(await speed(),72)
 await page.click('#fast')
 assert.equal(await page.isVisible('#speedMenu'),true)
 assert.equal(await page.locator('[data-multiple]').count(),6)
 await page.click('[data-multiple="2"]')
 assert.equal(await speed(),36)
 await page.click('[data-step="1"]')
 assert.equal(await speed(),40.5)
 await page.click('[data-step="-1"]')
 assert.equal(await speed(),36)
 await page.fill('#speedMenu input','3.5')
 await page.keyboard.press('Enter')
 assert.equal(await speed(),63)
 await page.screenshot({path:'test-output/v5/menu-'+w+'.jpg',quality:95})
 await page.keyboard.press('Escape')
 assert.equal(await page.isVisible('#speedMenu'),false)
 await page.keyboard.press('f')
 assert.equal(await speed(),18)
 await page.keyboard.press('f')
 assert.equal(await speed(),63)
 await page.click('#fast')
 await page.click('[data-multiple="4"]')
 await page.click('#fast')
 assert.equal(await speed(),72)
 assert.equal(await page.locator('#lift button').count(),2)
 assert.equal(await page.isVisible('#stick'),w===390)
 for(const width of (w===390?[390,360,320]:[w])){
  await page.setViewportSize({width,height:width===942?940:width===1366?840:844})
  await page.evaluate(()=>window.sample('city'))
  const layout=await page.evaluate(()=>{
   const rect=sel=>document.querySelector(sel).getBoundingClientRect()
   const holder=rect('.stamp')
   const a=rect('.stamp span:first-child'),b=rect('.stamp span:last-child')
   return {text:document.querySelector('.stamp').textContent,inside:
    a.height>0&&b.height>0&&a.bottom<=b.top&&[a,b].every(r=>r.left>=holder.left&&r.right<=holder.right&&r.top>=holder.top&&r.bottom<=holder.bottom),
    header:rect('#mast').right<rect('#tools').left,
    controls:['#tools','#compass','#fast','#dock'].every(sel=>rect(sel).width>0&&rect(sel).right<=innerWidth),
    tabs:document.querySelectorAll('#dock button').length}
  })
  console.log('界面检查',width,layout)
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
  await page.screenshot({path:'test-output/v5/ui-'+width+'.png'})
  if(w===942){
   await page.locator('#mast').screenshot({path:'test-output/v5/stamp.png'})
   const overlap=await page.evaluate(()=>{
    const head=document.querySelector('#tools').getBoundingClientRect()
    return [...document.querySelectorAll('#labels button:not([hidden])')].some(b=>{
     const r=b.getBoundingClientRect()
     return r.left<head.right&&r.right>head.left&&r.bottom>head.top&&r.top<head.bottom
    })
   })
   assert(!overlap,'地名和顶部工具栏重叠')
  }
  assert.deepEqual(layout,{text:'京城',inside:true,header:true,controls:true,tabs:5})
 }
 if(w===942){await page.close();continue}
 await page.setViewportSize({width:w,height:w===390?844:840})
 if(w===1366){
  const drag=async(dx,dy,button='left')=>{
   await page.mouse.move(593,415)
   await page.mouse.down({button})
   await page.mouse.move(593+dx,415+dy,{steps:4})
   await page.mouse.up({button})
   return page.evaluate(()=>window.sample())
  }
  const sample=()=>page.evaluate(()=>window.sample())
  const initialY=(await sample()).eye[1]
  await page.click('[data-lift="1"]')
  await page.waitForFunction(y=>window.sample().eye[1]>y,initialY,{timeout:3000})
  const wheel=async(delta,times)=>{
   await page.mouse.move(592,418)
   for(let i=0;i<times;i++)await page.mouse.wheel(0,delta)
   await page.waitForFunction(()=>window.sample().pending===0)
   return sample()
  }
  for(const mode of ['city','walk','fly']){
   for(const sign of [1,-1]){
    const before=await page.evaluate(m=>window.sample(m),mode)
    const after=await drag(sign*45,sign*32)
    assert.deepEqual(after.eye,before.eye)
    assert(sign*(after.direction[0]-before.direction[0])<0)
    assert(sign*(after.direction[1]-before.direction[1])>0)
   }
  }
  await page.evaluate(()=>window.sample('city'))
  await page.mouse.move(592,418)
  const aerial=await wheel(-250,7)
  assert(aerial.eye[1]>70&&aerial.eye[1]<100)
  await page.screenshot({path:'test-output/v5/approach.jpg',quality:94})
  const street=await wheel(-250,6)
  assert.equal(street.eye[1],2.14)
  assert.equal(street.fov,aerial.fov)
  assert(Math.abs(street.direction[1])<.1)
  await page.screenshot({path:'test-output/v5/landed.jpg',quality:94})
  const turn=await drag(42,-23)
  assert.deepEqual(turn.eye,street.eye)
  assert(turn.direction[0]<street.direction[0]&&turn.direction[1]<street.direction[1])
  const rising=await wheel(250,5)
  assert(rising.eye[1]>80&&rising.fov===street.fov)
  await page.click('[data-mode=fly]')
  assert.deepEqual((await sample()).eye,rising.eye)
  await page.click('[data-mode=walk]')
  assert((await wheel(250,4)).eye[1]>35)
  const initial=await page.evaluate(()=>window.sample('walk'))
  await page.keyboard.down('e')
  await page.waitForFunction(()=>window.sample().eye[1]>3)
  await page.keyboard.up('e')
  await page.keyboard.down('q')
  await page.waitForFunction(()=>window.sample().eye[1]===2.14)
  await page.keyboard.up('q')
  assert.deepEqual((await sample()).eye,initial.eye)
  console.log('俯瞰、落地、原地转头、升空、键盘升降和切换飞行检查通过')
  const before=await page.evaluate(()=>window.sample('city'))
  const after=await drag(40,32,'right')
  assert.deepEqual(after.direction,before.direction)
  assert(after.eye[0]<before.eye[0]&&after.eye[2]<before.eye[2])
 }
 if(w===390){
  const session=await page.context().newCDPSession(page)
  const touch=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))})
  const sample=()=>page.evaluate(()=>window.sample())
  const middle=async selector=>{
   const {x,y,width,height}=await page.locator(selector).boundingBox()
   return [x+width/2,y+height/2]
  }
  const start=await page.evaluate(()=>window.sample('walk'))
  assert((await page.locator('#stick i').boundingBox()).width>30)
  const [x,y]=await middle('#stick')
  const up=await middle('[data-lift="1"]'),down=await middle('[data-lift="-1"]')
  await touch('touchStart',[[x,y]])
  await touch('touchMove',[[x+28,y]])
  await touch('touchStart',[[x+28,y],up])
  console.log('组合触控', (await sample()).axes)
  await page.waitForFunction(([x,y])=>{
    const s=window.sample()
    return s.axes.x>.6&&s.axes.y===1&&s.eye[0]>x+.2&&s.eye[1]>y+.2
  },start.eye,{timeout:3500})
  await page.screenshot({path:'test-output/v5/touch-held.png'})
  await touch('touchEnd',[])
  await page.waitForFunction(()=>Object.values(window.sample().axes).every(a=>!a))
  await page.evaluate(()=>window.sample(0))
  const initialHeight=(await sample()).eye[1]
  await touch('touchStart',[down])
  await page.waitForFunction(y=>window.sample().eye[1]<y-.5,initialHeight,{timeout:3500})
  await touch('touchCancel',[])
  await page.waitForFunction(()=>window.sample().axes.y===0)
  console.log('摇杆、同时上升、下降及触点取消通过')
  const a=await page.evaluate(()=>window.sample('walk'))
  await touch('touchStart',[[92,350]])
  await touch('touchMove',[[148,302]])
  await touch('touchEnd',[])
  const b=await sample()
  assert.deepEqual(a.eye,b.eye)
  assert(b.direction[0]<a.direction[0]&&b.direction[1]<a.direction[1])
  await touch('touchStart',[[78,420],[310,420]])
  for(let d=110;d>=20;d-=10)await touch('touchMove',[[194-d,420],[194+d,420]])
  await touch('touchEnd',[])
  await page.waitForFunction(()=>window.sample().pending===0)
  assert((await sample()).eye[1]>8)
  console.log('单指转向、双指拉远通过')
  await page.setViewportSize({width:844,height:390})
  await page.evaluate(()=>window.sample('wall',.2))
  await page.screenshot({path:'test-output/v5/mobile-landscape.jpg'})
  const [stick,lift,travel]=await Promise.all(['#stick','#lift','#travel'].map(s=>page.locator(s).boundingBox()))
  assert(stick.x+stick.width<travel.x&&travel.x+travel.width<lift.x)
  await page.setViewportSize({width:390,height:844})
 }
 for(let [m,p] of (w===390?[['city'],['walk'],[0]]:[['city'],['walk'],[0],[1],[2],['axis',.4],['wall',.37],[20],[4]])){
  const before=Date.now()
  console.log(w,m,await page.evaluate(([m,p])=>window.sample(m,p),[m,p]))
  await page.screenshot({path:'test-output/v5/'+w+'-'+m+'.jpg',quality:94})
  console.log('ms',Date.now()-before)
 }
 if(w===1366){
  for(let i=0;i<36;i++){
   const view=await page.evaluate(i=>window.sample(i),i)
   assert(view.eye.every(Number.isFinite));assert(view.triangles>0)
  }
  for(let mode of ['axis','walk','wall']){
   for(let i=0;i<=20;i++){
    const view=await page.evaluate(([m,t])=>window.sample(m,t),[mode,i/20])
    assert(view.eye.every(Number.isFinite))
    if(mode==='walk')assert(view.eye[1]===2.14)
   }
   await page.screenshot({path:'test-output/v5/end-'+mode+'.jpg',quality:94})
  }
 }
 const closeView=await page.evaluate(()=>window.sample('walk',.36))
 assert.equal(closeView.models,62)
 assert(closeView.life.trams>=2&&closeView.life.people>5)
 const limit=await page.evaluate(()=>window.sample().life.time)
 await page.waitForFunction(t=>window.sample().life.time>t+.35,limit)
 const moved=await page.evaluate(()=>window.sample())
 assert.notEqual(moved.life.closest.distance,closeView.life.closest.distance)
 await page.keyboard.press('m')
 assert.equal((await page.evaluate(()=>window.sample())).audio,true)
 await page.keyboard.press('m')
 assert.equal((await page.evaluate(()=>window.sample())).audio,false)
 console.log('动态街景与声音开关通过',w,closeView.life.people,closeView.models)
 await page.click('#names')
 assert.equal(await page.locator('#names').getAttribute('aria-pressed'),'false')
 await page.click('#names')
 await page.click('#help')
 assert.equal(await page.locator('#pt').textContent(),'游览说明')
 await page.click('#close')
 await page.click('#blocks')
 assert.equal(await page.locator('#blocks').getAttribute('aria-pressed'),'false')
 await page.click('#blocks')
 await page.click('#places')
 assert.equal(await page.locator('#body button').count(),36)
 await page.locator('#body button').filter({hasText:'正阳门'}).click()
 await page.waitForTimeout(1500)
 assert.equal(await page.locator('#ct').textContent(),'正阳门')
 for(let m of ['axis','wall','walk','fly','city']){
  await page.click('[data-mode='+m+']')
  assert.equal(await page.evaluate(()=>window.sample().mode),m)
  if(m==='fly'){
   const a=await page.evaluate(()=>window.sample().eye)
   await page.keyboard.down('w');await page.waitForTimeout(250);await page.keyboard.up('w')
   assert.notDeepEqual(a,await page.evaluate(()=>window.sample().eye))
  }
  if(m==='wall'){
   await page.click('#play')
   await page.locator('#seek').fill('570')
   assert.equal(await page.inputValue('#seek'),'570')
   await page.click('#rate')
   await page.click('#loop')
   assert.equal(await page.textContent('#loop'),'内城一圈')
   await page.locator('#seek').fill('220')
   await page.click('#loop')
  }
 }
 if(w===1366){
  await page.keyboard.press('h')
  const stats=await page.evaluate(async()=>{
   let frames=[]
   for(let i=0;i<42;i++){
    await new Promise(requestAnimationFrame)
    window.sample('axis',.4+i/1400)
    frames.push(performance.now())
   }
   return Math.round(39000/(frames[41]-frames[2]))
  })
  console.log('flight FPS, desktop viewport',stats)
  for(let [name,m,t] of [['front','walk',.29],['aerial','axis',.395],['gate',0,0]]){
   await page.evaluate(([m,p])=>window.sample(m,p),[m,t])
   await page.screenshot({path:'test-output/v5/'+name+'.jpg',quality:96})
  }
 }
 assert.deepEqual(errors,[])
 await page.close()
}
}finally{await browser.close()}
