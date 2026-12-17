import {canals} from './water.js'
import {ambience} from './ambience.js'
import {streetLife} from './life.js'
import qianmenKit from '../assets/beijing.glb'
import wallsKit from '../assets/walls.glb'
import cityKit from '../assets/district.glb'
import {loadKit,placeModels,modelInfo} from './models.js'
import * as T from 'three'
import {joystick} from '../../rama/src/joystick.js'
import {speedMenu} from './speed.js'
import {Navigation,GROUND} from './navigation.js'
import {terrain} from './terrain.js'
import {fortifications} from './fort.js'
import {landmarks} from './landmarks.js'
import {flush,PI} from './shapes.js'
import {gates,gaps,inner,line,X,Z} from './atlas.js'
const $=id=>document.getElementById(id),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const paths={
 city:'M3 21V9l6-4v16M9 21V3h6v18m0-10 6-3v13H3m9-14v2m0 4v2',
 wall:'M2 5h4v4h4V5h4v4h4V5h4v16h-7v-5a3 3 0 0 0-6 0v5H2z',
 walk:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M6 13l1-4 5-2 4 5 4 1M12 7l-2 8-5 7m5-8 5 3 1 5',
 axis:'M12 2v20M6 8l6-6 6 6M4 15h4m8 0h4M4 20h4m8 0h4',
 fly:'M3 10 21 3l-7 18-3-8zM11 13 21 3',tag:'M3 3h9l10 10-9 9L3 12ZM7 7h1v1H7z',
 pin:'M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6M12 7v.5',
 fast:'M4 5l7 7-7 7M13 5l7 7-7 7',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',stop:'M5 5h14v14H5z',play:'M6 4v16l13-8Z',pause:'M8 5v14M16 5v14'}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
for(let b of document.querySelectorAll('[data-i]'))b.insertAdjacentHTML('afterbegin',icon(b.dataset.i))
async function startWorld(){
await loadKit(qianmenKit,cityKit,wallsKit)
const canvas=$('view')
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})}
catch(e){$('splash').textContent='无法启动三维场景，请用支持 WebGL 2 的浏览器打开。';throw e}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,1,38000)
scene.background=new T.Color(0xe0e2da);scene.fog=new T.FogExp2(0xe6e4d7,.00004)
const sun=new T.DirectionalLight(0xffedd5,2.65)
sun.castShadow=true
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
sun.shadow.mapSize.setScalar(innerWidth<760?2048:4096)
sun.shadow.bias=-.00017;sun.shadow.normalBias=.2
scene.add(new T.HemisphereLight(0xedf3ff,0xcab9a4,1.32),sun,sun.target)
const sky=new T.Mesh(new T.SphereGeometry(16000,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;
 void main(){vec3 n=normalize(v);float t=smoothstep(-.02,.48,n.y);
 vec3 c=mix(vec3(.84,.82,.71),vec3(.25,.52,.66),sqrt(t));
 vec2 p=n.xz/max(n.y+.025,.035)*3.;
 float cloud=0.,wt=.49;
 for(int j=0;j<5;j++){
  vec2 u=floor(p),r=fract(p);r=r*r*(3.-2.*r);
  vec4 a=fract(sin(vec4(dot(u,vec2(13.31,76.32)))+vec4(0.,13.31,76.32,89.63))*14275.58);
  cloud+=mix(mix(a.x,a.y,r.x),mix(a.z,a.w,r.x),r.y)*wt;
  p=mat2(1.56,1.16,-1.16,1.56)*p+4.215;wt*=.52;
 }
 c=mix(c,vec3(.924,.922,.874),smoothstep(.48,.76,cloud)*smoothstep(.08,.32,n.y)*.64);
 c+=vec3(.13,.09,.035)*pow(max(dot(n,normalize(vec3(.95,.87,.46))),0.),8.);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(sky)
const count=terrain(scene);fortifications();landmarks()
const updateLOD=flush(scene),updateModels=placeModels(scene)
const life=streetLife(scene),sound=ambience(),waterClock=canals(scene)
let streetTime=0,lifeFrame=-1
let infill=true
$('blocks').onclick=()=>{
 infill=!infill
 $('blocks').setAttribute('aria-pressed',infill)
 for(let mesh of scene.children)if(['tree','home','house','filler'].includes(mesh.name))mesh.visible=infill
 shadowRange=-1;dirty=true
}
const notes=[
 '1915 年已拆去瓮城和闸楼。城楼通高 43.65 米，南侧箭楼通高 35.37 米。',
 '城楼还在，箭楼已经不存。城门西侧另辟了通道。','城外有护城河和铁路。城门附近的轨道按旧图示意。','城楼尚在，箭楼已毁，台座仍存。城楼在 1951 年 9 月开始修缮。',
 '城楼和箭楼都在，城台高 12.6 米。同年 10 月起修缮。','城台上已经没有城楼，箭楼仍在。1955 年拆去城台。',
 '城楼、瓮城、箭楼仍在。城台宽 40.9 米、高 10.75 米。南侧通道暂按老图估算。','有城楼，已无箭楼。北侧闸楼仅示意位置。',
 '保留城楼，箭楼已经不存。东侧豁口尚未开辟。','城楼连台高约 26.3 米。按孔庆普的记录，保留当年冬季拆改前的瓮城。',
 '城楼尚在，箭楼已塌大半，残损部分未细化。','两座楼仍在，1954 年才拆除城楼和瓮城。',
 '两楼均受损。城台高 7.15 米，楼体仅示意位置。','关于城楼毁坏时间有不同记载，先只表现城台。','方形门洞。东便门瓮城按孔庆普记录保留到 1951 年 12 月，另有不同说法。','城楼与箭楼都比较小。1952 年才开始拆除。']
const locations=[
 ['正阳门',663,967,520,notes[0]],['故宫',663,654,1550,'紫禁城南北约 961 米，东西约 753 米。三大殿、后三宫和午门按组群表现，院落为简化布局。'],
 ['天坛',803,1248,490,'祈年殿、圜丘和斋宫分别定位。目前主要呈现屋顶和台基的轮廓。'],
 ['钟鼓楼',666,260,630,'站在中轴线北端，钟楼在北，鼓楼在南。'],
 ['天安门',663,817,640,'1951 年仍有长安左右门、中华门。人民英雄纪念碑尚未正式动工。'],
 ['北海',589,519,950,'琼华岛与白塔。水岸按历史图概括，岛上的寺院只做体量。'],
 ['前门大街',663,1004,265,'按 1951 年南北两个视角布置电车轨道和铺面。门面宽度和配色为估计。庆林春店名据老照片，其他店铺未补写名称。'],
 ['西单',427,825,650,'路口以西仍是两条旧街。西单到复兴门的新路在 1956 年底才完工。'],
 ['东单',869,835,640,'向西通往王府井南口。东侧仍按旧街走向示意。'],
 ['景山',663,533,680,'五座亭子沿山脊展开。山体和植被采用概略高度。'],
 ['什刹海',588,260,1160,'以实测图辨认积水潭、后海和前海的水岸轮廓。'],
 ['北京站',685,967,250,'当时的北京站在正阳门东侧。站房和钟楼按邻近年份照片概括。'],
 ['先农坛',603,1285,920,'永定门内大街以西。首版只标出坛区和主要建筑群的大致位置。'],
 ['雍和宫',841,193,600,'北城墙内。院落和殿堂只示意组群走向。'],
 ['白塔寺',367,520,560,'阜成门内的白塔。周围街区尚未精细复原。'],
 ['地安门',664,400,430,'位于景山北面的南北干道上。1951 年城门仍在。'],
 ['中华门',663,920,360,'在棋盘街北侧，从前门向北可以看到。'],
 ['正阳桥',663,989,200,'桥面在 1950 年改铺沥青。暂取技术档案转述的 32 米桥宽，另有 40.05 米的复原值。'],
 ...gates.slice(1).map(([n,u,v],i)=>[n,u,v,440,notes[i+1]]),
 ...gaps.slice(0,3).map(([n,u,v])=>[n,u,v,450,'后来开辟的通道，按旧图和街景暂定位置。'])]
const pins=locations.map(([n],i)=>{
 let b=document.createElement('button');b.textContent=n;b.onclick=()=>go(i);$('labels').append(b);return b
})
let W,H,mode='city',selected=-1,labels=true,running=false,progress=0,speed=1,anim,dirty=true
const nav=new Navigation(),eye=nav.eye
const key=new Set(),pt=new T.Vector3(),look=new T.Vector3()
const controls=joystick($('touch'))
const pacing=speedMenu(nav,$('fast'),$('speedMenu'))
let overview=true

// 由外城南垣沿东、北、西三面绕行，跳过内外城之间的共用城垣。
const ringPath=line([663,1429,900,1430,1063,1452,1100,1457,1104,1410,1124,1359,1112,1108,1113,950,1037,950,1038,570,1040,251,1041,164,1029,149,995,146,793,144,640,140,509,136,458,131,430,130,397,140,352,166,307,190,270,206,270,256,265,539,261,933,186,931,184,1108,178,1315,179,1450,313,1445,478,1433,578,1429,663,1429])
function makeLoop(ringPath){
const flightPoints=[]
for(let i=0;i<ringPath.length-1;i++){
 let p=ringPath[i],pre=ringPath[(i+ringPath.length-2)%(ringPath.length-1)],post=ringPath[i+1]
 for(let q of [pre,post]){
  let l=Math.hypot(p[0]-q[0],p[1]-q[1]),f=Math.min(.25,135/l)
  flightPoints.push(new T.Vector3(lerp(p[0],q[0],f),0,lerp(p[1],q[1],f)))
 }
}
const circuit=new T.CatmullRomCurve3(flightPoints,true);circuit.arcLengthDivisions=3000
return circuit
}
const innerLine=line(inner).reverse().slice(0,-1)
const first=innerLine.findIndex(([x,z])=>x===0&&z===0)
const loops=[makeLoop(ringPath),makeLoop([...innerLine.slice(first),...innerLine.slice(0,first+1)])]
let circuit=loops[0]
$('loop').onclick=()=>{
 circuit=circuit===loops[0]?loops[1]:loops[0]
 $('loop').textContent=circuit===loops[0]?'全城外圈':'内城一圈'
 progress=0;travel();play(true)
}
function resize(){
 W=innerWidth;H=innerHeight;cam.aspect=W/H;cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(3000000/W/H)))
 renderer.setSize(W,H,false);dirty=true
 if(overview)home()
}
function target(x,z,r,yaw,pitch){
 return {x:x+r*Math.sin(yaw)*Math.cos(pitch),z:z+r*Math.cos(yaw)*Math.cos(pitch),h:r*Math.sin(pitch),yaw,pitch}
}
function home(){
 const d=Math.min(41000,Math.max(14350,11950/cam.aspect))
 nav.set(target(0,Z(1020),d,0,1.07))
 overview=true;selected=-1;dirty=true
}
function renderPins(){
 $('labels').hidden=!labels||eye.y<28
 if($('labels').hidden)return
 let placed=[]
 for(let i of [...pins.keys()].sort((a,b)=>(b===selected)-(a===selected))){
  let [n,u,v]=locations[i],b=pins[i];b.hidden=true
  if(selected===i&&!$('card').hidden)continue
  if(eye.y>2450&&i!==selected&&![0,1,2,3,5,7,8,18,19,20,23,26,29,30,21,24].includes(i))continue
  pt.set(X(u),i===5?75:42,Z(v))
  if(eye.y<650&&eye.distanceTo(pt)>1750)continue
  pt.project(cam)
  let x=(pt.x+1)*W/2,y=(1-pt.y)*H/2-12,w=n.length*7+13
  if(pt.z>1||pt.z< -1||x<w||x>W-w||y<45||y>H-74||x<210&&y<127||x+w>W-(W<=760?208:490)&&y<(W<=760?94:106))continue
  if(x+w>W-117&&y<(W<=760?183:225))continue
  if(placed.some(([a,b,r])=>Math.abs(y-b)<39&&Math.abs(x-a)<r+w+3))continue
  placed.push([x,y,w]);b.style.left=Math.round(x)+'px';b.style.top=Math.round(y)+'px';b.className=selected===i?'on':'';b.hidden=false
 }
}
let shadowCenter=new T.Vector3(1e5,0,0),shadowRange=-1
function draw(){
 const grounded=eye.y<GROUND+.05
 $('height').textContent=grounded?'地面':('高度 '+Math.round(eye.y).toLocaleString('zh-CN')+' 米')
 $('height').hidden=overview||running
 $('pad').hidden=mode!=='walk'&&mode!=='fly'&&!(mode==='city'&&eye.y<35)

 cam.position.copy(eye);cam.rotation.order='YXZ';cam.rotation.set(-nav.pitch,nav.yaw,0)
 cam.near=Math.max(.22,eye.y*.045);cam.far=eye.y>500?65000:22000;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 scene.fog.density=.00001+.00035*Math.exp(-eye.y/820)
 sky.position.copy(eye);sky.visible=eye.y<12000
 const span=eye.y>2000?6300:eye.y>600?2050:eye.y>180?880:310
 let c=cam.getWorldDirection(look).multiplyScalar(Math.max(span*.32,Math.min(nav.viewScale(),span*.8))).add(eye)
 c.y=0
 if(span===6300)c.set(0,0,-1150)
 if(shadowRange!==span||shadowCenter.distanceTo(c)>span*.35){
  shadowRange=span;shadowCenter.copy(c)
  const s=sun.shadow.camera
  Object.assign(s,{left:-span,right:span,bottom:-span,top:span,near:1,far:span*6})
  s.updateProjectionMatrix();sun.position.set(.95,.87,.46).multiplyScalar(span*1.3).add(c);sun.target.position.copy(c)
  sun.shadow.bias=-.00008;renderer.shadowMap.needsUpdate=true
 }
 waterClock(streetTime)
 life.generate(cam,streetTime)
 lifeFrame=streetTime
 if(sound.active()){const {closest,people}=life.stats();sound.update(cam,closest,people)}
 if(updateModels(cam,infill)||life.active()&&eye.y<240)renderer.shadowMap.needsUpdate=true
 updateLOD(cam,infill);renderer.render(scene,cam)
 $('needle').style.transform='rotate('+nav.yaw+'rad)'
 renderPins();dirty=false
}
function play(status){
 running=status;$('play').innerHTML=icon(status?'pause':'play')
}
function change(m){
 controls.reset();pacing.close();nav.stop();overview=false;mode=m;selected=-1;anim=null;key.clear();play(false);dirty=true
 $('card').hidden=$('panel').hidden=true
 for(let b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',m===b.dataset.mode)
 $('loop').hidden=m!=='wall'
 $('travel').hidden=!['axis','walk','wall'].includes(m)
 $('pad').hidden=!['walk','fly'].includes(m)
 $('hint').innerHTML=['axis','wall'].includes(m)?'空格暂停 · 拖动进度条<br>拖动画面接管镜头':m==='walk'?'拖动环顾 · 滚轮后拉升空<br>方向键移动 · 空格播放或暂停':'拖动环顾 · 滚轮升降<br>WASD 移动 · Q 降低 · E 升高'
}
function go(i,near=false){
 let [n,u,v,d,tip]=locations[i],from=nav.pose()
 change('city');selected=i
 let gate=gates.find(g=>g[0]===n)
 let a=gate?{南:0,北:PI,东:PI/2,西:-PI/2}[gate[3]]:0
 let r=(near?Math.min(132,d*.5):d)*Math.max(1,.76/cam.aspect)
 let end=target(X(u),i===0&&near?Z(975):Z(v),r,a+(near?-.29:.28),near?.315:.615)
 if(i===6)end=target(0,Z(v),near?84:215,0,near?.12:.265)
 from.yaw=end.yaw+Math.atan2(Math.sin(from.yaw-end.yaw),Math.cos(from.yaw-end.yaw))
 anim={from,end,start:performance.now(),duration:near?760:1300}
 $('ct').textContent=n;$('desc').textContent=tip;$('card').hidden=false
 $('near').textContent=near?'拉远查看 →':'靠近查看 →';$('near').onclick=()=>go(i,!near)
}
function travel(){
 nav.stop()
 if(mode==='axis'){
  eye.set(0,226+100*Math.sin(progress*PI),lerp(Z(1500),Z(333),progress))
  nav.yaw=0;nav.pitch=.47+.076*T.MathUtils.smoothstep(progress,.91,1)
  let y=eye.z/6.6+951
  $('track').textContent=y>1355?'永定门':y>1130?'天坛与先农坛':y>936?'前门':y>813?'天安门':y>560?'故宫':y>450?'景山':'钟鼓楼'
 }else if(mode==='wall'){
  let p=circuit.getPointAt(progress),q=circuit.getPointAt((progress+.009)%1),t=circuit.getTangentAt(progress)
  eye.set(p.x-t.z*95,112,p.z+t.x*95)
  nav.yaw=Math.atan2(eye.x-q.x,eye.z-q.z);nav.pitch=.48
  let nearest=gates.reduce((a,b)=>Math.hypot(X(b[1])-p.x,Z(b[2])-p.z)<Math.hypot(X(a[1])-p.x,Z(a[2])-p.z)?b:a)
  $('track').textContent=nearest[0]+'一带'
 }else if(mode==='walk'){
  eye.set(0,2.14,lerp(Z(1022),Z(987.7),progress));nav.yaw=0;nav.pitch=-.066-.135*T.MathUtils.smoothstep(progress,.64,1)
  $('track').textContent=progress<.65?'前门大街':'正阳桥'
 }
 $('seek').value=Math.round(progress*1000);dirty=true
}
function start(m){
 change(m)
 if(m==='city')home()
 else if(m!=='fly'){progress=0;travel();play(m!=='walk')}
}
for(let b of document.querySelectorAll('[data-mode]'))b.onclick=()=>start(b.dataset.mode)
$('stop').onclick=()=>start('fly')
$('play').onclick=()=>{if(!running&&progress>=1)progress=0;play(!running)}
$('seek').oninput=e=>{play(false);progress=e.target.value/1000;travel()}
$('rate').onclick=()=>{speed=speed===4?.5:speed*2;$('rate').textContent=speed+'×'}
$('names').onclick=()=>{$('names').setAttribute('aria-pressed',labels=!labels);dirty=true}
$('dismiss').onclick=()=>{$('card').hidden=true;dirty=true}
$('close').onclick=()=>{$('panel').hidden=true}
function toggleSound(){
 const active=sound.toggle()
 const button=$('audioToggle')
 if(button){
  button.textContent=active?'关闭环境音':'开启环境音'
  button.setAttribute('aria-pressed',active)
 }
 dirty=true
}
function panel(title){
 if(!$('panel').hidden&&$('pt').textContent===title){$('panel').hidden=true;return false}
 $('panel').hidden=false;$('card').hidden=true;$('pt').textContent=title;$('body').replaceChildren();$('panel').scrollTop=0;return true
}
$('places').onclick=()=>{
 if(!panel('选择地点'))return
 for(let [t,ids] of [['地标与街道',Array.from({length:17},(_,i)=>i+1)],['内城九门',[0,18,19,20,21,22,23,24,25]],['外城七门',[26,27,28,29,30,31,32]],['其他通道',[33,34,35]]]){
  $('body').insertAdjacentHTML('beforeend','<h3>'+t+'</h3><div class="grid"></div>')
  for(let i of ids){let b=document.createElement('button');b.textContent=locations[i][0];b.onclick=()=>go(i);$('body').lastChild.append(b)}
 }
}
$('mast').onclick=$('help').onclick=()=>{
 if(!panel('游览说明'))return
 $('body').innerHTML=`<h3>1951 年夏 · 复原草模</h3><p>本版用于核对北京内外城的空间布局。街道以主要路口为准，少数连接段、豁口和桥位为近似。城外只有少量延伸，未覆盖今天二环内的全部地块。</p>
 <p>城门按留存情况区分。点击“街区”可隐藏批量生成的院落和树木。前门建筑依据老照片及文献建模。门店、院落和人车为示意，其他地标仍在细化。街景可自由移动，暂未限制穿墙。</p>
 <h3>街市环境音</h3><button id="audioToggle" aria-pressed="${sound.active()}">${sound.active()?'关闭环境音':'开启环境音'}</button>　按 M 切换
 <h3>怎样游览</h3><p>按住左键拖动，原地环顾四周。向前滚动鼠标滚轮，镜头靠近并降低。向后滚动，镜头拉远并升高。右键拖动平移。触屏可用双指移动或缩放。点击地名查看，点罗盘朝北。</p>
 <p>中轴线和城墙巡游可拖动进度条。巡游时点击“全城外圈”可以切换为绕内城一圈。点击方框转为自由飞行。前门街景可播放步行路线，也可自行移动。</p>
 <p>按方向键或 WASD 移动，Q 降低，E 升高，点击顶部的移动倍速选择档位，也可用加减按钮微调或直接输入。F 切换常速与上次选择的倍速，按住 Shift 临时加速。触屏用左侧摇杆移动，按住右侧箭头升降。H 隐藏界面，Esc 回到全城。</p>
 <h3>历史资料 · 需联网</h3>
 <p><a target="_blank" rel="noopener" href="https://gis.sinica.edu.tw/beijing/">1937 年实测北平市内外城地形图</a><br><a target="_blank" rel="noopener" href="https://www.loc.gov/item/2006458556/">1950 年北京市街道详图</a><br><a target="_blank" rel="noopener" href="https://wwj.beijing.gov.cn/bjww/resource/cms/article/bjww_362762/10853221/2020082409102444613.pdf#page=87">孔庆普的城墙、城楼修缮与拆除记录</a><br><a target="_blank" rel="noopener" href="https://www.thepaper.cn/newsDetail_forward_9033446">五十年代街景照片</a></p>`
 $('audioToggle').onclick=toggleSound
}
function take(moving=false){
 anim=null;overview=false
 if(running)play(false)
 if(mode==='axis'||mode==='wall'||(moving&&mode==='walk'))change('fly')
 dirty=true
}
function zoom(f){
 take(true)
 nav.zoom(Math.log(f))
}
// 先接管自动路线，再由摇杆记录触点，避免切换模式时清除刚按下的输入。
$('touch').addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 take(true)
 nav.cancel()
},true)
for(const b of $('lift').children){
 let start=0
 b.addEventListener('pointerdown',()=>{start=performance.now()})
 b.onclick=e=>{
  // 键盘激活或短按也至少走一步，即使按下与松开发生在同一帧。
  if(e.detail&&performance.now()-start>80)return
  take(true)
  nav.cancel()
  const dy=Number(b.dataset.lift)
  if(nav.velocity.y*dy<=0)nav.velocity.y=dy*nav.moveSpeed*.24
 }
}
$('compass').onclick=()=>{
 take()
 nav.cancel();nav.yaw=0
}
function pan(a,b){
 nav.move(a,b)
 dirty=true
}
canvas.oncontextmenu=e=>e.preventDefault()
function wheel(e){
 e.preventDefault()
 const unit=e.deltaMode===1?18:e.deltaMode===2?H:1
 if(e.deltaY)zoom(Math.exp(clamp(e.deltaY*unit*(e.ctrlKey?.013:.0028),-.75,.75)))
}
canvas.onwheel=wheel
$('labels').onwheel=wheel
const pointers=new Map()
function gesture(){
 const [p,q]=pointers.values()
 return {x:(p.clientX+q.clientX)/2,y:(p.clientY+q.clientY)/2,d:Math.hypot(p.clientX-q.clientX,p.clientY-q.clientY)}
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 $('panel').hidden=true;take();nav.cancel()
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId)
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return
 const before=pointers.size===2?gesture():null
 pointers.set(e.pointerId,e)
 let dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
 if(before||e.buttons===2||e.shiftKey){
  const v=Math.max(nav.viewScale(),eye.y*1.22,6)*.78/H
  if(before){
   const after=gesture()
   dx=after.x-before.x;dy=after.y-before.y
   // 平移和缩放共用双指手势，保持尚未播放完的缩放量。
   take(true)
   nav.move(-dx*v,-dy*v,true)
   nav.zoom(Math.log(clamp(before.d/Math.max(1,after.d),.8,1.25)))
  }else{take(true);pan(-dx*v,-dy*v)}
 }else if(pointers.size===1){
  nav.drag(dx,dy,cam.fov,H)
 }
 dirty=true
}
const moveKeys={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
onkeydown=e=>{
 let k=e.key.toLowerCase();k=moveKeys[k]||k
 if(k==='escape'&&!$('speedMenu').hidden){
  pacing.close()
  $('fast').focus()
  return
 }
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if($('speedMenu').contains(e.target)&&(e.target.tagName==='INPUT'||k===' '||k==='enter'))return
 if(!e.repeat){
  if(k==='f')pacing.toggle()
  if(k==='m')toggleSound()
  if(k==='1')start('city')
  if(k==='2')go(6)
  if(k==='3')start('walk')
  if(k==='4')go(1)
  if(k==='5')go(2)
  if(k==='6')start('axis')
  if(k==='7'||k==='8'){circuit=loops[Number(k==='8')];$('loop').textContent=k==='7'?'全城外圈':'内城一圈';start('wall')}
  if(k==='-'||k==='='||k==='+')pacing.scale(k==='-' ? .5 : 2)
 }
 if(k==='h'&&!e.repeat){controls.reset();pacing.close();$('ui').hidden=!$('ui').hidden}
 if(k==='escape'){if(!$('panel').hidden)$('panel').hidden=true;else{$('ui').hidden=false;start('city')}}
 if(k===' '&&!$('travel').hidden){e.preventDefault();if(!e.repeat)$('play').click()}
 if(['w','a','s','d','q','e','shift'].includes(k)){e.preventDefault();take(k!=='shift');key.add(k)}
}
onkeyup=e=>{let k=e.key.toLowerCase();key.delete(moveKeys[k]||k)}
onblur=()=>{key.clear();pointers.clear();nav.stop()}
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);take(true);key.add(b.dataset.key)}
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>key.delete(b.dataset.key)
}
let last=performance.now()
function tick(t){
 let dt=clamp((t-last)/1000,0,.12);last=t
 if(anim){
  let f=clamp((t-anim.start)/anim.duration,0,1),s=f*f*(3-2*f),obj={}
  for(let k in anim.from)obj[k]=lerp(anim.from[k],anim.end[k],s)
  nav.set(obj);dirty=true;if(f===1)anim=null
 }
 if(running){
  progress=Math.min(1,progress+dt*speed/({wall:160,axis:80,walk:125}[mode]||1));travel()
  if(progress===1)play(false)
 }
 if(nav.advance(dt))dirty=true
 if(!anim&&!running&&nav.fly(dt,key,controls.axes))dirty=true
 if(!document.hidden){
  streetTime+=dt
  if(dirty||life.active()&&streetTime-lifeFrame>=1/(W<760?22:30)-.001||eye.y<120&&streetTime-lifeFrame>.066||sound.active()&&streetTime-lifeFrame>.25)draw()
 }
 requestAnimationFrame(tick)
}
start('city');resize();window.onresize=resize;draw();$('splash').hidden=true;requestAnimationFrame(tick)
if(['#walk','#axis','#wall','#fly'].includes(location.hash))start(location.hash.slice(1))
if(location.hash==='#inner'){circuit=loops[1];$('loop').textContent='内城一圈';start('wall')}
if(location.hash==='#palace')go(1)
if(location.hash==='#temple')go(2)
if(location.hash==='#test')window.sample=(m,p=0)=>{
 if(typeof m==='number'){go(m);if(anim){nav.set(anim.end);anim=null}}
 else if(m){start(m);if(![ 'city','fly'].includes(m)){progress=p;travel();play(false)}}
 draw()
 return {mode,count,life:life.stats(),audio:sound.active(),models:Object.keys(modelInfo()).length,axes:{...controls.axes},moveSpeed:nav.moveSpeed,fov:cam.fov,yaw:nav.yaw,pitch:nav.pitch,pending:nav.pending,eye:eye.toArray(),direction:cam.getWorldDirection(look).toArray(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,labels:pins.filter(b=>!b.hidden).length}
}

}
startWorld().catch(e=>{
 console.error(e)
 $('splash').hidden=false
 $('splash').textContent='模型加载失败，请使用新版浏览器打开完整的离线文件。'
})
