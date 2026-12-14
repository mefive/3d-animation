import * as T from 'three'
import {destinations,modes,point,polar,cities,cityAt,distance2D,surface,openSea,island,phases,tau} from './atlas.js'
import {simulate,gravity} from './motion.js'
import {life} from './life.js'
import {atmosphere} from './weather.js'
import {clamp} from './flight.js'
const $=id=>document.getElementById(id)
const axis=new T.Vector3(0,0,1)
export function expedition({world,cam,scene,hint,keys,pad,mobile,enter,resetView}){
 const {inside,barriers,exhibits,U,lamp}=world
 const move=simulate(barriers),s=move.state,actors=life(inside,cam,scene)
 const weather=atmosphere(inside,U,lamp),atlas=$('atlas')
 const sim={active:false,story:false,phase:5,cycle:false,focus:-1,clock:0,angle:0,place:0,sound:{},enclosed:false}
 let last=-1,action=null,water=false,atFlower=false,nearHall=false
 function chooseMode(mode,p=s.pos,quiet=false){
   move.set(mode,p);s.shore=false
   const flying=s.mode==='fly'||s.mode==='bike'
   pad.setFlight(flying)
   const touchHint=flying?'左侧摇杆移动，右侧箭头升降，拖动画面转向':'推动摇杆移动，拖动画面转向'
   if(!quiet)hint(mobile.matches?touchHint:{walk:'WASD 行走 · 空格跳跃 · 按住 Shift 奔跑',boat:'WASD 驾驶 · 按住 Shift 加速',bike:'WASD 飞行 · Q / E 升降 · 松开后滑行',fly:'WASD 飞行 · Q / E 升降'}[s.mode])
   for(const button of $('vehicles').children){
     button.classList.toggle('on',button.dataset.mode===s.mode)
   }
 }
 function arrive(index,custom){
   const [,a,r,z,mode,pitch,,yaw=0]=destinations[index]
   atlas.close();sim.active=true;sim.focus=-1;sim.place=index;last=-1
   sim.angle=a
   enter()
   resetView(yaw,pitch)
   chooseMode(mode,custom||point(a,r||surface(a,z),z),true)
   hint(!custom&&![2,3,4,5,6,7,8,11,14].includes(index)?destinations[index][6]:'',2300)
 }
 function startChapter(story){
   sim.story=story;sim.phase=story?0:5;sim.cycle=story
   arrive(0)
   hint(story?'':mobile.matches?'左侧摇杆移动，右侧箭头升降，拖动画面转向':'打开舱内地图，选择想去的地点')
 }
 function leave(){
   sim.active=false;sim.focus=-1;sim.sound={};sim.cycle=false;sim.story=false;sim.phase=5
   U.density.value=1
 }
 function renderSelection(i){
   const [,a,r,z,mode]=destinations[i]
   $('pin').style.left=(5+z*1.82)+'%'
   $('pin').style.top=(50+Math.cos(a)*(r||8)*4.63)+'%'
   $('description').textContent=destinations[i][6]+'　·　'+modes[mode]
 }
 destinations.forEach(([name],index)=>{
   const b=document.createElement('button')
   b.textContent=name;b.dataset.index=String(index+1).padStart(2,'0')
   b.onmouseenter=b.onfocus=()=>renderSelection(index)
   b.onclick=()=>{
     if(sim.story){sim.story=false;sim.cycle=false;sim.phase=5}
     arrive(index)
   };$('landmarks').appendChild(b)
 })
 function tab(settings){
   $('travel').classList.toggle('on',!settings);$('settings').classList.toggle('on',settings)
   $('places').hidden=settings;$('environment').hidden=!settings
   renderSelection(sim.place);syncSettings()
 }
 function open(settings=false){
   keys.clear();pad.reset();tab(settings);atlas.showModal()
 }
 $('dismiss').onclick=()=>atlas.close()
 atlas.addEventListener('click',e=>{
   const r=atlas.getBoundingClientRect()
   if(e.target===atlas&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))atlas.close()
 })
 $('map').onclick=()=>open();$('conditions').onclick=()=>open(true)
 $('settings').onclick=()=>tab(true);$('travel').onclick=()=>tab(false)

 $('apply').onclick=()=>{if(!sim.active)arrive(0);else atlas.close()}
 function syncSettings(){
   $('phase').value=sim.phase
   $('phaseLabel').textContent=phases[Math.round(sim.phase)]
   $('cycle').textContent=sim.cycle?'暂停演变':(sim.phase===5||sim.phase>=7)?'从沉睡开始播放':'自动演变'
   $('period').value=s.period;$('air').value=s.air
   $('spinText').textContent=s.period+' 秒 · 内壁 '+(gravity(8,s.period)/9.80665).toFixed(2)+' g'
   $('airText').textContent=s.air.toFixed(2)+' 倍'
 }
 $('cycle').onclick=()=>{sim.cycle=!sim.cycle;if(sim.cycle&&(sim.phase>=7||sim.phase===5))sim.phase=0;syncSettings()}
 for(let [k,id] of [['period','period'],['air','air']])$(id).oninput=e=>{s[k]=+e.target.value;syncSettings()}
 function phase(n){sim.cycle=false;sim.phase=n;syncSettings()}
 $('phase').oninput=e=>phase(+e.target.value)
 $('defaults').onclick=()=>{s.period=240;s.air=1;phase(5)}
 phases.forEach((name,i)=>{
   let b=document.createElement('button');b.textContent=name;b.onclick=()=>phase(i);$('ticks').appendChild(b)
 })
 for(let id of ['walk','fly','bike','boat']){
   const b=document.createElement('button');b.textContent=modes[id];b.dataset.mode=id
   b.onclick=()=>switchMode(id);$('vehicles').appendChild(b)
 }
 function stairs(){
   pad.setFlight(false);move.descend();sim.angle=s.stairAngle
   resetView(0,-.86)
   for(const b of $('vehicles').children)b.classList.toggle('on',b.dataset.mode==='walk')
   hint(mobile.matches?'摇杆向前推下楼，向后拉上楼':'W 下行 · S 上行 · 按住 Shift 加速')
 }
 function fromFlight(p,yaw,pitch){
   sim.story=false;sim.phase=5;sim.cycle=false
   const [a]=polar(p)
   sim.active=true;sim.place=0;sim.angle=a;sim.focus=-1
   enter();resetView(yaw,pitch);chooseMode('fly',p)
 }
 function switchMode(mode){
   const [a,r,z]=polar(s.pos)
   if(!mode)mode=s.mode==='fly'?(openSea(a,z)?'boat':'walk'):'fly'
   if(mode==='walk'&&z<3.2&&r<1.6){stairs();return}
   if(mode==='boat'&&!openSea(a,z)){arrive(9);return}
   if(mode==='walk'&&openSea(a,z)){
     if(distance2D(a,z,.12,25)<1.94){arrive(8);return}
     chooseMode('walk',point(a,8,z>25?30.10:19.9));hint('已上岸');return
   }
   if(mode==='fly'||mode==='bike'){
     const lift=s.mode==='walk'||s.mode==='boat'?.009:0
     chooseMode(mode,point(a,Math.max(0,r-lift),z))
   }else chooseMode(mode)
 }
 function perform(){if(action)action();else if(s.mode==='walk')move.jump()}
 $('interact').onclick=perform
 function context(a,r,z,i){
   const nearest=i>=0?distance2D(a,z,cities[i][1],cities[i][2]):99
   const flower=distance2D(a,z,.36,35)
   nearHall=i>=0&&nearest<.072&&r>surface(a,z)-.060
   atFlower=flower<.095&&r>7.43
   sim.enclosed=nearHall&&nearest<.048
   let prompt='',run=null
   if(!s.stairs&&z<3.2&&r<1.6){prompt='沿阶梯下行';run=stairs}
   else if(nearHall){
     prompt=sim.focus===i?'收起全息模型':'查看全息模型'
     run=()=>{sim.focus=sim.focus===i?-1:i;hint(sim.focus===i?cities[i][4]:'已收起',5600)}
   }else if(i>=0&&nearest<.22&&r>7.75){
     prompt='进入'+cities[i][3]
     run=()=>{arrive(i+2,point(cities[i][1],surface(a,z)-.002,cities[i][2]-.020));resetView(0,.28)}
   }else if(atFlower){
     prompt='靠近观察花朵'
     run=()=>{arrive(11,point(.36,7.498,34.994));hint('花瓣随气流摆动，根部连接着金属地板。')}
   }else if(water&&s.mode==='boat'&&distance2D(a,z,.12,25)<1.93){
     prompt='登上纽约岛';run=()=>arrive(8)
   }else if(s.shore){
     prompt=s.mode==='boat'?'靠岸':'登船'
     run=()=>switchMode(s.mode==='boat'?'walk':'boat')
   }else if(s.mode==='walk'&&Math.abs(z-20)<.15){
     prompt='登船';run=()=>chooseMode('boat',point(a,8,20.07))
   }
   if(!nearHall)sim.focus=-1
   if(nearHall&&(sim.phase<3||sim.phase>6.87)){prompt='启动罗摩';run=()=>phase(5)}
   if(!prompt&&!s.stairs&&s.mode==='walk'&&mobile.matches){prompt='跳跃';run=()=>move.jump()}
   action=run
   if(s.mode==='boat'&&(sim.phase<1.3||sim.phase>6.7)&&!prompt){prompt='解冻海面';run=()=>phase(5);action=run}
   const label=prompt?prompt+(mobile.matches?'':'　X'):''
   if($('interact').textContent!==label)$('interact').textContent=label
 }
 function view(yaw,pitch){
   cam.quaternion.setFromAxisAngle(axis,sim.angle)
   cam.quaternion.multiply(new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')))
 }
 function update(dt,yaw,pitch,zoom){
   sim.clock+=dt
   if(sim.cycle){
     sim.phase=Math.min(7,sim.phase+dt/12)
     if(sim.phase>=7)sim.cycle=false
   }
   view(yaw,pitch)
   const conditions=weather(sim.clock,sim.phase,s.pos,sim.enclosed)
   move.update(dt,keys,cam.quaternion,sim.clock,U.climate.value,pad.axes)
   if(s.landed){s.landed=false;resetView(0,.1);hint('已到达北部平原')}
   const [a,r,z]=polar(s.pos),region=cityAt(a,z)
   if(!s.stairs&&(s.mode==='walk'||s.mode==='boat'||r>1.25)){
     const diff=Math.atan2(Math.sin(a-sim.angle),Math.cos(a-sim.angle))
     sim.angle+=diff*(s.mode==='walk'||s.mode==='boat'?1:1-Math.exp(-dt*2))
   }
   view(yaw,pitch)
   cam.position.copy(s.pos)
   if(s.mode==='walk'&&s.grounded)cam.position.addScaledVector(point(a,1,0),.000046*Math.sin(s.step))
   if(s.mode==='boat')cam.rotateZ(.025*Math.sin(sim.clock*1.8)*(1+conditions.storm))
   if(s.mode==='bike')cam.rotateZ(.07*Math.sin(sim.clock*1.2))
   if(conditions.drive>.01)cam.rotateX(.0026*Math.sin(sim.clock*19)*conditions.drive)
   cam.fov=clamp((s.mode==='walk'?73:85)+zoom+(innerWidth<innerHeight?14:0),25,108)
   cam.near=s.mode==='walk'||s.mode==='boat'||s.mode==='bike'?.00011:.00065
   cam.setViewOffset(innerWidth,innerHeight,0,0,innerWidth,innerHeight);cam.updateMatrixWorld()
   water=openSea(a,z)
   context(a,r,z,region)
   const name=s.stairs?'诸神阶梯':z<3.2?'中央轮毂':r<.29?'中轴线':region>=0&&r>5?(nearHall?cities[region][3]:cities[region][0]):z<20?'北部平原':z<30?'圆柱海':z<30.25?'南方巨崖':z>39?'南极尖锥':'南部平原'
   if(sim.clock-last>.12){
     last=sim.clock
     $('sector').textContent='RAMA　/　'+z.toFixed(2)+' KM'
     $('location').textContent=name
     $('numbers').textContent='高度 '+Math.max(0,(surface(a,z)-r)*1000).toFixed(0)+' m　'+s.speed.toFixed(1)+' m/s　'+(gravity(r,s.period)/9.80665).toFixed(2)+' g'
     $('conditions').textContent=phases[Math.round(sim.phase)]+' · 环境设置'
   }
   const {dawn,active,flash,storm,drive}=conditions
   U.dawn.value=dawn;U.density.value=s.air;U.clockTime.value=sim.clock
   exhibits(sim.clock,active,s.pos,sim.focus)
   actors(sim.clock,s.pos,active,s.mode,U.climate.value,dawn)
   const source=region>=0?point(cities[region][1],7.99,cities[region][2]):water?point(.12,7.99,21.84):point(.65,1.4,44)
   sim.sound={storm,drive,flash,water,active,source,cam,step:s.step,indoors:sim.enclosed,speed:s.speed}
 }
 function reset(clock,p){
   U.climate.value.set(0,0,0,0);lamp.intensity=U.dawn.value*1.84
   actors(clock,p,0,'',U.climate.value,U.dawn.value);exhibits(clock,0,p,-1)
   weather(clock,5,p,true)
 }
 return {sim,startChapter,fromFlight,update,arrive,leave,reset,perform,open,switchMode,jump:move.jump,state:s}
}
