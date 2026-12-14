import {createRenderer} from './render.js'
import {shots,pose,view,clamp} from './route.js'
import {land} from './world.js'

const $=id=>document.getElementById(id),body=document.body
const canvas=$('world'),gallery=$('gallery'),figs=gallery.querySelectorAll('figure')
let mode='home',index=6,cam,elapsed=0,time=0,paused=false,flat=false,draw,frame,stamp=0,timer
let lastFocus=null,manual=false
const keys={},stick=[0,0]
const touch='ontouchstart' in window || navigator.maxTouchPoints>0
function icon(button,name,label){
 button.querySelector('use').setAttributeNS('http://www.w3.org/1999/xlink','href','#'+name)
 button.setAttribute('aria-label',label);button.title=label
}
function notify(text){
 clearTimeout(timer);$('notice').textContent=text;$('notice').hidden=false
 timer=setTimeout(()=>$('notice').hidden=true,3700)
}
function panel(open,info=false){
 $('screen').hidden=!open
 if(open){
   lastFocus=document.activeElement
   clearInput()
   $('locations').hidden=info;$('info').hidden=!info
   $('heading').textContent=info?'场景介绍':'地宫导览'
   $('panel').scrollTop=0
   $('dismiss').focus()
 }else if(lastFocus)lastFocus.focus()
}
function caption(){
 const tour=mode==='tour'
 body.classList.toggle('free',!tour)
 body.classList.toggle('flat',flat)
 $('counter').textContent=(flat?'图片模式':tour?'自动游览':'自由探索')+'　0'+(index+1)+' / 07'
 $('place').textContent=shots[index][0]
 $('story').textContent=shots[index][1]
 $('switch').querySelector('span').textContent=tour?(flat?'浏览图片':'自由探索'):'自动游览'
 icon($('switch'),tour?'compass':'play',$('switch').textContent)
 icon($('toggle'),paused?'play':'pause',paused?'继续':'暂停')
 for(let i=0;i<shots.length;i++){
   figs[i].classList.toggle('current',i===index)
   $('locations').children[i].classList.toggle('active',i===index)
 }
}
function fallback(error){
 if(flat)return
 console.warn('已切换为图片模式',error)
 flat=true;draw=null
 canvas.hidden=true
 if(mode==='home')return
 gallery.classList.add('show')
 caption()
 notify('当前无法显示三维场景，已切换为图片模式。')
}
function home(){
 mode='home'
 cancelAnimationFrame(frame)
 clearInput();panel(false)
 $('home').hidden=false;$('scene').hidden=true;$('return').hidden=true
 gallery.classList.remove('show');body.classList.remove('free')
 $('notice').hidden=true
 for(const b of $('locations').children)b.classList.remove('active')
}
function start(next,i,keep=false){
 const wasHome=mode==='home'
 if(!$('screen').hidden)panel(false)
 clearInput()
 mode=next;index=i;elapsed=0;paused=false;manual=false
 if(!keep||!cam)cam=view(i)
 $('home').hidden=true;$('scene').hidden=false;$('return').hidden=false
 $('notice').hidden=true
 gallery.classList.toggle('show',flat||!draw)
 caption()
 if(!flat&&mode==='free'&&wasHome)notify(touch?'拖动画面环顾四周，左侧移动，右侧升降':'拖动鼠标环顾四周，W A S D 移动，Q E 升降，滚轮缩放')
 cancelAnimationFrame(frame)
 stamp=0
 frame=requestAnimationFrame(loop)
}
function go(delta){start(mode,(index+delta+shots.length)%shots.length)}
function pause(){
 if(mode!=='tour')return
 paused=!paused
 caption()
}
function loop(now){
 if(mode==='home')return
 const dt=stamp?Math.min((now-stamp)/1000,.2):0
 stamp=now
 frame=requestAnimationFrame(loop)
 if(document.hidden||!$('screen').hidden)return
 const tour=mode==='tour'
 if(!paused){
   time+=dt
   if(tour)elapsed+=dt
 }
 const duration=flat?5:shots[index][2]
 const t=clamp(elapsed/duration)
 if(tour){
   cam=pose(index,t)
   $('progress').firstElementChild.style.transform='scaleX('+((index+t)/shots.length)+')'
   const fade=flat?0:clamp(1-Math.min(elapsed,duration-elapsed)*2.4)
   canvas.style.opacity=index===6&&t>.5?'1':String(1-fade*.86)
   if(t>=1){
     if(index===6){
       start('free',6,true)
       notify(flat?'游览结束，可左右切换图片':'游览结束，已切换到自由探索')
     }else start('tour',index+1)
     return
   }
 }else{
   canvas.style.opacity='1'
   move(dt)
 }
 if(flat)return
 try{
   if(!draw){
     draw=createRenderer(canvas)
     gallery.classList.remove('show')
   }
   const door=tour&&index===0?clamp((t-.26)*2.2):1
   draw(cam,time,door*door*(3-2*door),dt)
 }catch(e){fallback(e)}
}
function move(dt){
 if(flat)return
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-stick[1]
 const r=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick[0]
 const v=(keys.e?1:0)-(keys.q?1:0)
 if(!f&&!r&&!v)return
 const k=dt*(keys.shift?106:47)/Math.max(1,Math.hypot(f,r,v)),a=cam.yaw,b=cam.pitch
 const p=cam.p
 let x=clamp(p[0]+k*(f*Math.sin(a)*Math.cos(b)+r*Math.cos(a)),-655,655)
 let z=clamp(p[2]+k*(-f*Math.cos(a)*Math.cos(b)+r*Math.sin(a)),-655,617)
 let y=clamp(p[1]+k*(v+f*Math.sin(b)),Math.max(land(x,z)+9,5),490)
 if(z>=521&&Math.abs(x)<25&&y>184&&y<233){
   if(Math.abs(x)>11||y<202||y>222)return
 }
 if(Math.abs(x)<121&&Math.abs(z)<78&&y>84&&y<169&&
   Math.abs(x)<18+(y-85)*1.46&&Math.abs(z)<16+(y-85)*.95)return
 cam.p=[x,y,z]
 if(!manual){manual=true;$('place').textContent='自由探索';$('counter').textContent='';$('story').textContent='通过地宫导览可前往指定地点'}
}
function turn(dx,dy){
 if(mode!=='free'||flat)return
 const scale=2.3/Math.max(350,innerHeight)/cam.zoom
 cam.yaw-=dx*scale;cam.pitch=clamp(cam.pitch+dy*scale,-1.51,1.51)
}
let mouse=null,look=null,distance=0,stickId=null
function clearInput(){
 for(const k in keys)delete keys[k]
 mouse=look=stickId=null;distance=0
 joystick(0,0)
}
function joystick(x,y){
 const d=Math.max(34,Math.hypot(x,y))
 stick[0]=x/d;stick[1]=y/d
 $('stick').firstElementChild.style.transform='translate('+(34*x/d)+'px,'+(34*y/d)+'px)'
}
function handleStick(t){
 const b=$('stick').getBoundingClientRect()
 joystick(t.clientX-b.left-b.width*.5,t.clientY-b.top-b.height*.5)
}
function listen(el,type,fn){el.addEventListener(type,fn,{passive:false})}
listen($('stick'),'touchstart',e=>{
 e.preventDefault();stickId=e.changedTouches[0].identifier;handleStick(e.changedTouches[0])
})
listen($('stick'),'touchmove',e=>{
 e.preventDefault()
 for(let i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===stickId)handleStick(e.changedTouches[i])
})
for(const type of ['touchend','touchcancel'])listen($('stick'),type,()=>{stickId=null;joystick(0,0)})
for(const [id,k] of [['rise','e'],['sink','q']]){
 listen($(id),'touchstart',e=>{e.preventDefault();keys[k]=true})
 for(const type of ['touchend','touchcancel'])listen($(id),type,()=>keys[k]=false)
 $(id).onmousedown=()=>keys[k]=true
}
$('stick').onmousedown=e=>{stickId='mouse';handleStick(e)}
canvas.onmousedown=e=>{mouse=e}
window.addEventListener('mousemove',e=>{
 if(stickId==='mouse')handleStick(e)
 if(mouse){turn(e.clientX-mouse.clientX,e.clientY-mouse.clientY);mouse=e}
})
window.addEventListener('mouseup',()=>{mouse=null;if(stickId==='mouse'){stickId=null;joystick(0,0)}
 keys.e=keys.q=false})
listen(canvas,'wheel',e=>{
 e.preventDefault()
 if(mode==='free')cam.zoom=clamp(cam.zoom*Math.exp(-e.deltaY*.001),.58,3)
})
function gesture(e){
 e.preventDefault()
 const t=e.targetTouches,a=t[0],b=t[1]
 if(b){
   const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
   if(distance&&mode==='free')cam.zoom=clamp(cam.zoom*d/distance,.58,3)
   distance=d;look=null
 }else{
   if(a&&look)turn(a.clientX-look.clientX,a.clientY-look.clientY)
   look=a;distance=0
 }
}
for(const type of ['touchstart','touchmove','touchend','touchcancel'])listen(canvas,type,gesture)
window.addEventListener('blur',clearInput)
document.addEventListener('visibilitychange',()=>{stamp=0;clearInput()})
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase()
 if(!$('screen').hidden){
   if(k==='escape')panel(false)
   if(k==='tab'){
     const last=$('locations').hidden?$('dismiss'):$('locations').lastElementChild
     if(e.shiftKey&&document.activeElement===$('dismiss')){e.preventDefault();last.focus()}
     else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();$('dismiss').focus()}
   }
   return
 }
 if(mode==='home')return
 if(k==='escape')home()
 else if(k===' '&&mode==='tour'){e.preventDefault();if(!e.repeat)pause()}
 else if((mode==='tour'||flat)&&k==='arrowleft')go(-1)
 else if((mode==='tour'||flat)&&k==='arrowright')go(1)
 else keys[k]=true
})
window.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()])
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WebGL context lost')})
$('enter').onclick=()=>start('tour',0)
$('explore').onclick=()=>start('free',6)
$('guide').onclick=()=>panel(true)
$('about').onclick=()=>panel(true,true)
$('return').onclick=home
$('dismiss').onclick=()=>panel(false)
$('screen').onclick=e=>{if(e.target===$('screen'))panel(false)}
$('toggle').onclick=pause
$('prev').onclick=()=>go(-1)
$('nextPlace').onclick=()=>go(1)
$('switch').onclick=()=>mode==='free'?start('tour',index===6?0:index):start('free',index,true)
shots.forEach(([name],i)=>{
 const b=document.createElement('button')
 const img=figs[i].querySelector('img').cloneNode()
 img.alt=''
 b.innerHTML=name+'<svg><use xlink:href="#next"/></svg>'
 b.insertBefore(img,b.firstChild)
 b.onclick=()=>start('free',i)
 $('locations').appendChild(b)
})
// Sound is optional and starts only on a user gesture.
let audio,sounding=false
$('audio').onclick=async()=>{
 try{
   if(!audio){
     audio=new (window.AudioContext||window.webkitAudioContext)()
     for(const [i,hz] of [55,82.41,110.12,164.81,220,329.63].entries()){
       const tone=audio.createOscillator(),gain=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain()
       tone.frequency.value=hz;gain.gain.value=.055/(1+i)
       lfo.frequency.value=.043+i*.021;depth.gain.value=gain.gain.value*.9
       tone.connect(gain);gain.connect(audio.destination);lfo.connect(depth);depth.connect(gain.gain)
       tone.start();lfo.start()
     }
   }
   if(sounding)await audio.suspend()
   else await audio.resume()
   sounding=!sounding
   $('audio').setAttribute('aria-pressed',String(sounding))
   $('audio').setAttribute('aria-label',sounding?'关闭环境音':'开启环境音')
   notify(sounding?'已开启环境音':'已关闭环境音')
 }catch(e){notify('当前浏览器无法播放环境音')}
}
const root=document.documentElement
if(document.fullscreenEnabled||document.webkitFullscreenEnabled){
 $('full').hidden=false
 const maximized=()=>document.fullscreenElement||document.webkitFullscreenElement
 $('full').onclick=async()=>{
   try{
     if(maximized())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
     else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
   }catch(e){notify('当前浏览器无法切换全屏')}
 }
 const update=()=>icon($('full'),maximized()?'exit':'expand',maximized()?'退出全屏':'全屏')
 document.addEventListener('fullscreenchange',update)
 document.addEventListener('webkitfullscreenchange',update)
}
body.classList.add('ready')
