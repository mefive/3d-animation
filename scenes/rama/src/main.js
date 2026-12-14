import * as T from 'three'
import {phases} from './atlas.js'
import {joystick} from './joystick.js'
import {movement} from './motion.js'
import {expedition} from './expedition.js'
import {world} from './world.js'
import {ease,clamp,pose,stops,duration,constrain} from './flight.js'
import {post} from './post.js'
import {soundscape} from './audio.js'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'),ui=$('ui'),guide=$('guide')
const glyph={
 off:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
 audio:'<path d="M11 4 5 9H2v6h3l6 5zM15 9q3 3 0 6m3-9q6 6 0 12"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.3 9a2.7 2.7 0 1 1 4.2 2.3Q12 12 12 13.5m0 3h.01"/>',
 screen:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
 exit:'<path d="M8 4v5H3m13-5v5h5M8 20v-5H3m13 5v-5h5"/>',
 home:'<path d="M3 11 12 3l9 8v9h-7v-6h-4v6H3z"/>',
 play:'<path d="M6 4v16l14-8z"/>',pause:'<path stroke-width="3" d="M8 5v14m8 0V5"/>',
 mode:'<path d="m21 3-6 18-4-8-8-4zM11 13 21 3"/>',
 auto:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 hide:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 close:'<path d="m5 5 14 14m0-14L5 19"/>',replay:'<path d="M4 11a8 8 0 1 1 2 7M4 4v7h7"/>'
}
function icon(id,k=id,label=''){
 $(id).innerHTML='<svg viewBox="0 0 24 24">'+glyph[k]+'</svg>'+label
 $(id).setAttribute('aria-label',label||$(id).title)
}
for(let i of ['screen','help','home','hide','close'])icon(i)
icon('audio','off')
function fail(message){$('err').textContent=message;$('err').style.display='grid'}
try{boot()}catch(e){console.error(e);fail('无法启动三维场景。请用支持 WebGL 2 的浏览器打开，并检查硬件加速设置。')}
function boot(){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance'})
 renderer.debug.onShaderError=(gl,p,v,f)=>{console.error(gl.getProgramInfoLog(p),gl.getShaderInfoLog(v),gl.getShaderInfoLog(f));fail('当前设备无法编译着色器，请尝试使用其他浏览器。')}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.002,230)
 const model=world(scene),{U,inside,outside,lock,doors,spin,space}=model,fx=post(renderer),audio=soundscape()
 const V=T.Vector3
 const velocity=new V(),start=pose(0,1600,1000)
 U.sun.value.set(-.014,.236,-1).normalize().applyQuaternion(start.rot)
 let lastInput=0,freeTime=0,spinStart=-35*Math.PI/120,ratio=1,t=0,clock=0,free=false,playing=false,home=true,hidden=false,zoom=0,rate=1,section=0
 let yaw=0,pitch=0,baseRot=new T.Quaternion(),pos=new V(),keys=new Set(),hintTimer,manual=-100,origin=new V(),direction=new V()
 const segments=[...document.querySelectorAll('#stops .chapter')],bars=document.querySelectorAll('#stops b')
 function resize(){
   const d=Math.min(devicePixelRatio,1.6,Math.sqrt(2950000/innerWidth/innerHeight))*ratio
   const w=Math.floor(innerWidth*d),h=Math.floor(innerHeight*d)
   renderer.setSize(w,h,false);fx.resize(w,h);U.resolution.value.set(w,h)
 }
 window.addEventListener('resize',resize);resize()
 function hint(txt,ms=3300){
   $('hint').textContent=txt;$('hint').classList.toggle('visible',!!txt)
   clearTimeout(hintTimer);hintTimer=setTimeout(()=>$('hint').classList.remove('visible'),ms)
 }
 function wake(){
   lastInput=clock
   ui.classList.remove('quiet')
   canvas.style.cursor=''
 }
 window.addEventListener('pointermove',wake)
 window.addEventListener('pointerdown',wake)
 window.addEventListener('keydown',wake)
 const pad=joystick($('touch'))
 const mobile=matchMedia('(pointer:coarse)')
 const tour=expedition({world:model,cam,scene,hint,keys,pad,mobile,
   enter(){t=duration;home=playing=free=hidden=false;manual=-100;keys.clear();info()},
   resetView(y,p){yaw=y;pitch=p;zoom=0}
 })
 const {sim}=tour
 icon('dismiss','close');icon('clear','hide')
 $('clear').onclick=toggleUI;$('back').onclick=()=>seek(3)
 function storyStatus(){
   const finished=sim.phase>=7
   if(finished!==ui.classList.contains('ended')){
     ui.classList.toggle('ended',finished)
     if(finished){hidden=false;info()}
   }
   const action=finished?'replay':sim.cycle?'pause':'play'
   if($('storyPlay').dataset.action!==action){
     $('storyPlay').dataset.action=action
     $('storyPlay').title=finished?'重播第三章':sim.cycle?'暂停播放':'继续播放'
     icon('storyPlay',action)
   }
   $('progress').value=sim.phase
   const sec=Math.floor(sim.phase*12)
   const elapsed=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' / 1:24'
   if($('elapsed').textContent!==elapsed)$('elapsed').textContent=elapsed
   const stage=phases[Math.round(sim.phase)]
   if($('stage').textContent!==stage)$('stage').textContent=stage
 }
 function toggleStory(){
   if(sim.phase>=7)tour.startChapter(true)
   else sim.cycle=!sim.cycle
   storyStatus()
 }
 function info(){
   wake()
   if(!sim.active)pad.setFlight(free)
   else if(hidden)pad.reset()
   ui.classList.toggle('story',sim.story)
   if(!sim.story)ui.classList.remove('ended')
   $('chapterName').textContent=sim.story?'第三章 · 罗摩苏醒':sim.active?'第二章 · 探索罗摩':'第一章 · 进入罗摩'
   ui.classList.toggle('manual',free||sim.active)
   ui.classList.toggle('exploring',sim.active)
   ui.classList.toggle('arrived',!sim.active&&!free&&t===duration)
   ui.classList.toggle('home',home);ui.classList.toggle('hidden',hidden);ui.inert=hidden
   $('play').title=free?'返回航线并继续':playing?'暂停航行（空格）':t>=duration?'重新航行':'继续航行（空格）'
   icon('play',playing?'pause':t>=duration&&!free?'replay':'play')
   icon('mode',free?'auto':'mode',free?'返回航线':'自由飞行')
   $('speed').textContent=rate+'×'
   $('hud').textContent=''
 }
 function seek(n,isHome=false){
   if(sim.active)tour.leave()
   if(home&&n===0)spinStart=spin.rotation.z
   t=stops[n];section=n;free=false;home=isHome;playing=!home;hidden=false;manual=-100
   keys.clear();yaw=pitch=zoom=0;info()
   if(home)hint('')
   else if(mobile.matches)hint(n===0?'拖动画面环顾四周，轻点画面可隐藏或显示操作栏':'')
   else hint(n===0?'拖动环顾四周 · 空格暂停航行':n===3?'拖动环顾四周 · 按 G 自由飞行':'')
 }
 function togglePlay(){
   if(home||(!free&&t>=duration))return seek(0)
   if(free){free=false;yaw=pitch=zoom=0}
   playing=!playing;hint('');info()
 }
 function fly(){
   if(home)return
   if(t>=42&&!free){tour.fromFlight(cam.position,yaw,pitch-.4);return}
   free=!free;playing=false;keys.clear();velocity.set(0,0,0)
   if(free){freeTime=t;pos.copy(cam.position);baseRot.copy(cam.quaternion);hint(mobile.matches?'左侧摇杆移动，右侧箭头升降，拖动画面转向':'WASD 移动 · Q / E 升降 · 按住 Shift 加速',3800)}
   else hint(mobile.matches?'已回到航线，点播放键继续航行':'已回到航线，按空格继续')
   yaw=pitch=0;info()
 }
 function throwLight(){
   if(cam.position.z> -1.52){hint('进入中央轮毂后可释放照明弹');return}
   manual=clock;origin.copy(cam.position);cam.getWorldDirection(direction)
 }
 function toggleUI(){hidden=!hidden;info()}
 $('start').onclick=()=>seek(0);$('direct').onclick=()=>seek(3)
 $('explore').onclick=$('continue').onclick=()=>tour.startChapter(false)
 $('awaken').onclick=$('advance').onclick=$('restart').onclick=()=>tour.startChapter(true)
 $('brand').onclick=$('storyHome').onclick=$('finish').onclick=()=>seek(0,true)
 $('storyPlay').onclick=toggleStory
 $('progress').oninput=e=>{sim.phase=+e.target.value;if(sim.phase>=7)sim.cycle=false;storyStatus()}
 segments.forEach((b,i)=>b.onclick=()=>seek(i))
 $('play').onclick=togglePlay;$('home').onclick=()=>seek(0,true);$('mode').onclick=fly
 $('speed').onclick=()=>{rate=rate===1?2:rate===2?.5:1;info()}
 $('hide').onclick=toggleUI
 $('audio').onclick=()=>{const on=audio.toggle();$('audio').title=on?'关闭声音':'开启声音';icon('audio',on?'audio':'off')}
 $('screen').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
   catch{hint('当前浏览器不支持全屏')}
 }
 document.onfullscreenchange=()=>{const full=document.fullscreenElement;$('screen').title=full?'退出全屏':'全屏（F）';icon('screen',full?'exit':'screen')}
 $('help').onclick=()=>{keys.clear();pad.reset();guide.showModal()};$('close').onclick=()=>guide.close()
 guide.onclick=e=>{
   const b=guide.getBoundingClientRect()
   if(e.target===guide&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))guide.close()
 }
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.altKey||e.ctrlKey||guide.open)return
   if($('atlas').open){
     if(['m','t'].includes(e.key.toLowerCase()))$('atlas').close()
     return
   }
   let k=e.key.toLowerCase()
   if(k===' '&&e.target.closest('button:focus-visible'))return
   if(k===' ')e.preventDefault()
   if(e.repeat)return
   if(k==='m'||k==='t'){if(hidden)toggleUI();tour.open(k==='t');return}
   if(sim.story){
     if(k===' '){toggleStory();return}
     if(k==='r'){tour.startChapter(true);return}
     if(['v','x','g','w','a','s','d','q','e'].includes(k))return
   }
   if(sim.active){
     if(k==='g'){seek(3);playing=false;info();return}
     if(k==='r'){tour.arrive(sim.place);return}
     if(k==='v'){tour.switchMode();return}
     if(k==='x'){tour.perform();return}
     if(k===' '){tour.jump();return}
   }
   if(!sim.active&&'wasdqe'.includes(k)&&k.length===1&&!free&&!home)fly()
   keys.add(k)
   if(k===' ')togglePlay()
   if(k==='g')fly()
   if(k==='r')seek(section)
   if((k==='h'&&!home)||(hidden&&k==='escape'))toggleUI()
   if(k==='l'&&!home)throwLight()
   if(k==='f')$('screen').click()
   if(k==='?'||k==='/'){if(hidden)toggleUI();$('help').click()}
   if(/^[1-4]$/.test(k))seek(+k-1)
 })
 window.onkeyup=e=>keys.delete(e.key.toLowerCase());window.onblur=()=>{keys.clear();velocity.set(0,0,0)}
 let pointers=new Map(),moved=0,tappedQuiet=false
 canvas.onpointerdown=e=>{
   tappedQuiet=ui.classList.contains('quiet')
   canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);moved=0
 }
 canvas.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return
   let [x,y]=pointers.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y
   moved+=Math.abs(dx)+Math.abs(dy)
   if(pointers.size===2){
     const [a,b]=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1]
     zoom=clamp(zoom+(Math.hypot(a-x,b-y)-Math.hypot(a-e.clientX,b-e.clientY))*.19,-45,29)
   }else if(!home){
     const scale=cam.fov*.019/innerHeight
     yaw+=dx*scale;pitch=clamp(pitch+dy*scale,-1.55,1.55)
   }
   pointers.set(e.pointerId,[e.clientX,e.clientY])
 }
 canvas.onpointerup=e=>{pointers.delete(e.pointerId);if(moved<4&&!home&&!tappedQuiet)toggleUI()}
 canvas.onpointercancel=e=>pointers.delete(e.pointerId)
 canvas.onwheel=e=>{wake();if(!home)zoom=clamp(zoom+e.deltaY*.033,-45,29)}
 function move(dt){
   const step=movement(keys,pad.axes)
   let speed=pos.z>0?clamp(pos.z*.55,.063,4):pos.z> -1.55?.115:1.25
   const before=pos.clone()
   const target=step.applyQuaternion(cam.quaternion).multiplyScalar(speed*(keys.has('shift')?3:1)*rate)
   velocity.lerp(target,1-Math.exp(-dt*(pos.z> -1.64&&pos.z<1?12:5)))
   pos.addScaledVector(velocity,dt)
   constrain(pos,before,doors)
   $('hud').textContent='距中轴线 '+Math.hypot(pos.x,pos.y).toFixed(2)+' km'
 }
 function project(light,p,amount){
   const np=p.clone().project(cam)
   light.set(np.x*.5+.5,np.y*.5+.5,np.z>1||np.z< -1?0:amount)
 }
 function draw(dt){
   clock+=dt
   if(playing){
     t=Math.min(t+dt*rate,duration)
     if(t>26&&t<29.5&&!pointers.size){
       const f=Math.exp(-1.6*dt*rate)
       yaw*=f;pitch*=f;zoom*=f
     }
     if(t===duration){playing=false;hidden=false;info()}
   }
   if(!hidden&&playing&&clock-lastInput>3.8&&!ui.classList.contains('quiet')){
     ui.classList.add('quiet');canvas.style.cursor='none'
   }
   if(sim.active){
     spin.rotation.z=0;inside.visible=lock.visible=true;outside.visible=space.visible=false
     for(let door of doors)for(let [m] of door.parts)m.position.x=m.position.y=0
     tour.update(dt,yaw,pitch,zoom)
     if(sim.story)storyStatus()
     pos.copy(cam.position)
     const age=clock-manual,flash=ease(0,.24,age)*(1-ease(2.6,5,age))
     U.flash.value=flash;U.flarePos.value.copy(origin).addScaledVector(direction,age*3.3)
     project(fx.params.flare.value,U.flarePos.value,flash*1.7)
     fx.params.sunspot.value.z=0
     audio.update(49,flash,0,sim.sound)
     fx.draw(scene,cam);return
   }
   const shot=pose(t,innerWidth,innerHeight)
   cam.quaternion.copy(free?baseRot:shot.rot).multiply(new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')))
   if(free){
      move(dt)
      if(pos.z<-1.52&&freeTime<duration)freeTime=Math.min(duration,Math.max(31,freeTime)+dt*rate)
   }else pos.copy(shot.pos)
   const eventTime=free?freeTime:t
   cam.position.copy(pos)
   cam.fov=clamp(shot.fov+zoom,20,110)
   cam.near=pos.z<1&&pos.z> -2.5?.0007:.005
   cam.setViewOffset(innerWidth,innerHeight,-shot.dx*innerWidth,shot.dy*innerHeight,innerWidth,innerHeight)
   cam.updateMatrixWorld()
   if(home)spin.rotation.z+=dt*.009
   else spin.rotation.z=(Math.min(t,35)-35)*Math.PI/120+(spinStart+35*Math.PI/120)*(1-ease(0,16,t))
   outside.visible=pos.z> -1.5;space.visible=outside.visible;lock.visible=pos.z> -4||free||Math.abs(yaw)>1||Math.abs(pitch)>1
   inside.visible=pos.z<-.7
   let pulse=0
   doors.forEach(({parts,z},j)=>{
     let open=1-ease(.052,.185,Math.abs(pos.z-z))
     if(j===2&&!free)open=ease(29,30.8,t)*(1-ease(31.2,32.7,t))
     doors[j].open=open
     pulse=Math.max(pulse,Math.sin(open*Math.PI))
     for(let [m,a] of parts){m.position.x=.158*open*Math.cos(a);m.position.y=.158*open*Math.sin(a)}
   })
   U.clockTime.value=clock
   U.dawn.value=ease(36.4,42,eventTime)
   tour.reset(clock,pos)
   const custom=clock-manual<5
   let age=custom?clock-manual:eventTime-33.16
   let flash=ease(0,.4,age)*(1-ease(2.6,5,age))
   U.flash.value=flash
   if(custom)U.flarePos.value.copy(origin).addScaledVector(direction,age*3.3)
   else U.flarePos.value.set(.17*age,age*.48,-2.16-age*3.1)
   project(fx.params.flare.value,U.flarePos.value,flash*1.7)
   project(fx.params.sunspot.value,pos.clone().addScaledVector(U.sun.value,100),pos.z>0?1-ease(0,6,t):0)
   audio.update(eventTime,flash,pulse)
   section=stops.reduce((s,v,i)=>t>=v?i:s,0)
   segments.forEach((b,i)=>b.classList.toggle('active',i===section))
   bars.forEach((b,i)=>b.style.transform='scaleX('+clamp((t-stops[i])/(stops[i+1]-stops[i]))+')')
   fx.draw(scene,cam)
 }
 let last=performance.now(),ticks=0,elapsed=0
 function animate(now){
   requestAnimationFrame(animate)
   const dt=Math.max(0,Math.min(.1,(now-last)*.001));last=now
   if(guide.open||$('atlas').open||document.hidden)return
   if(++ticks>20)elapsed+=dt
   if(ticks>100){
     if(elapsed>2.9&&ratio>.6){ratio*=.82;resize()}
     ticks=0;elapsed=0
   }
   draw(dt)
 }
 document.onvisibilitychange=()=>{last=performance.now();keys.clear();audio.visibility()}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('图形处理器连接中断，正在等待恢复…')})
 canvas.addEventListener('webglcontextrestored',()=>location.reload())
 info();requestAnimationFrame(animate)
 if(location.hash==='#test')window.inspectFlight=(time)=>{seek(0,time===-1);hint('');playing=false;t=Math.max(0,time);info();draw(0)}
}
