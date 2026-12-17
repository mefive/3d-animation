import {embankments} from './water.js'
import {asset} from './models.js'
import {finish} from './finish.js'
import * as T from 'three'
import {inner,outer,roads,gates,gaps,rails,lakes,X,Z,line,point} from './atlas.js'
import {PI,box,bar,mesh,tree,rand,pick,segments,local,ink} from './shapes.js'
const water='#386f7a'
const moats=[
 [249,968,249,940,251,538,255,256,255,200,309,176,394,124,429,112,432,112,446,104,461,104,473,113,510,121,793,126,1011,129,1043,134,1058,161,1057,252,1056,570,1051,918,1045,946,1047,958,1065,972],
 [167,970,242,970,281,968,393,968,429,982,463,968,636,975,650,983,663,989,677,981,694,975,845,970,864,984,875,986,898,970,1065,972,1136,975],
 [249,920,172,918,169,1110,166,1324,166,1466,308,1460,480,1449,579,1444,663,1445,904,1445,1061,1466,1110,1471,1115,1404,1135,1360,1122,1108,1126,937,1052,937]]
export const forbidden=[618,581,708,581,708,727,618,727,618,581]
const parks=[
 [611,573,716,573,716,735,611,735],
 [626,488,703,488,703,570,626,570],
 [548,409,616,402,628,442,625,564,555,566,542,497],
 [565,574,607,574,608,819,515,818,514,769,535,695],
 [617,736,720,736,720,822,614,822],
 [684,1418,684,1217,692,1195,705,1175,727,1165,754,1163,819,1163,849,1167,868,1185,879,1206,881,1418],
 [548,1204,648,1204,648,1423,548,1423],
 [819,152,862,153,861,212,819,212],
 [444,1331,544,1327,544,1420,444,1420],
 [435,134,509,141,500,216,449,174],
 [530,204,639,304,645,394,579,388,568,312,546,240],
 [975,1114,1044,1105,1104,1162,1107,1350,1077,1404,1009,1336],
 [518,756,533,747,577,737,582,778,555,812,520,819]]
const noBuild=[
 [603,574,724,574,724,824,604,824],
 [621,479,706,479,707,574,622,574],
 [628,818,701,818,701,847,676,847,676,930,646,930,646,847,628,847],
 [649,927,678,927,678,994,649,994],
 [645,990,681,990,681,1053,645,1053],
 [591,952,756,952,756,976,591,976],
 [658,236,674,236,674,282,658,282],
 [780,1215,826,1215,826,1396,780,1396],
 [720,1281,825,1281,825,1329,720,1329],
 [565,1234,641,1234,641,1397,565,1397],
 [570,494,605,494,605,561,570,561],
 [356,504,380,504,380,540,356,540],
 [824,148,864,148,864,239,824,239],
 [458,812,489,812,489,824,458,824],
 [720,837,849,837,849,921,720,921]]
function canvas(n){
 let el=document.createElement('canvas');el.width=el.height=n
 const c=el.getContext('2d',{willReadFrequently:n<3000})
 c.scale(n/11000,n/11000);c.translate(5500,6700)
 c.lineJoin='round';c.lineCap='round'
 return c
}
function path(c,pts,color,w=0){
 c.beginPath()
 for(let [x,z] of pts)c.lineTo(x,z)
 if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 else{c.fillStyle=color;c.fill()}
}
function stain(c,x,z,w,h,col){c.fillStyle=col;c.fillRect(x-w/2,z-h/2,w,h)}
export function terrain(scene){
 const c=canvas(4096),mask=canvas(2200)
 stain(c,0,-1200,11000,11000,'#9eaa7d')
 stain(mask,0,-1200,11000,11000,'#000')
 const reserve=(pts,w=0)=>path(mask,pts,'black',w)
 for(let j=0;j<7200;j++){
  let x=rand()*11000-5500,z=rand()*11000-6700
  stain(c,x,z,40+rand()*320,30+rand()*168,pick(['#81895244','#d7b16a55','#cfbc8155','#6a87532f']))
 }
 // 城外田野向远处逐渐淡出
 for(let rot=0;rot<4;rot++){
  c.save();c.translate(0,-1200);c.rotate(rot*PI/2)
  const fade=c.createLinearGradient(4300,0,5450,0)
  fade.addColorStop(0,'#9eaa7d00');fade.addColorStop(1,'#9eaa7d')
  c.fillStyle=fade;c.fillRect(4300,-5500,1200,11000);c.restore()
 }
 for(let p of [inner,outer]){
  path(c,line(p),'#ad9e86');path(mask,line(p),'#fff')
  path(c,line(p),'#8d8f66',72);reserve(line(p),61)
 }
 for(let p of parks){
  path(c,line(p),'#657e51');path(mask,line(p),'#555')
  path(c,line(p),'#686f4d',6)
 }
 for(let i=0;i<112000;i++){
  let x=rand()*11000-5500,z=rand()*11000-6700
  stain(c,x,z,rand()*60,rand()*32,pick(['#fff7e212','#362b120b','#83945b14']))
 }
 path(c,line([625,821,702,821,702,845,675,845,675,929,648,929,648,845,625,845]),'#cfba99')
 for(let a of [inner,outer]){
  let l=line(a);path(c,l,'#5c513f66',27);reserve(l,56)
 }
 for(let a of noBuild)reserve(line(a))
 for(let a of lakes){
  const l=line(a);path(c,l,'#627451',18);path(c,l,water);reserve(l);reserve(l,12)
 }
 for(let [i,a] of moats.entries()){
  let l=line(a),w=[42,31,27][i];path(c,l,'#6d7855',w+25);path(c,l,water,w)
  reserve(l,w+14);embankments(l,w)
 }
 for(let a of [[620,395,618,405],[494,185,514,207,524,202],[636,304,646,304],[696,818,718,818,726,790,726,740],[712,714,714,769,704,806,685,815,637,815,616,809,611,770,611,729]]){
  path(c,line(a),water,10);reserve(line(a),18)
 }
 const f=line(forbidden)
 path(c,f,water,116);path(c,f,'#bda68c');path(c,f,'#96826b',9)
 for(let [name,w,...a] of roads){
  const l=line(a);reserve(l,w+12)
  path(c,l,'#786a58',w+4);path(c,l,'#c3b496',w+1)
  segments(l,(p,q,len,ang)=>{
   bar(p,q,.12,.09,w+3,0xbca988,1)
   bar(p,q,.22,.09,w,w>11?0x847e74:0xb5a185,.6)
  })
 }
 for(let a of rails){
  const l=line(a);reserve(l,15);path(c,l,'#655945',6.8)
  segments(l,(p,q,len,ang)=>{
   bar(p,q,.27,.16,3.3,0x615444,1)
   for(let k of [-.73,.73]){
    let start=local(...p,ang,0,k),end=local(...q,ang,0,k)
    bar(start,end,.43,.17,.19,0x393531,.12)
   }
  })
 }
 // 控制门区生成范围，跨河桥面独立布置。
 for(let [i,[name,u,v,side]] of gates.entries()){
  let [x,z]=point([u,v])
  let a={南:0,北:PI,西:-PI/2,东:PI/2}[side]
  let amount=i===0?295:i>=9?153:190
  reserve([[x,z],local(x,z,a,0,amount)],i===0?119:i>=9?84:127)
  if(i!==0)reserve([local(x,z,a,-90,-16),local(x,z,a,90,-16)],38)
  let offset=[Z(988)-Z(951),207,151,144,119,175,126,118,203,106,93,99,126,86,86,86][i]
  if(!i)asset('Bridge',x,0,z+offset)
  else bridge(x,z,a,offset,i===9?23:15,68)
 }
 function bridge(x,z,a,off,w,d){
  let [cx,cz]=local(x,z,a,0,off)
  box(cx,0,cz,w,.33,d,0x968b7a,a)
  for(let side of [-1,1]){
   const [ax,az]=local(cx,cz,a,0,side*16)
   box(ax,-3.5,az,w-.64,3.53,1.83,0x6c6861,a)
   let [xx,zz]=local(cx,cz,a,w/2*side,0)
   box(xx,.32,zz,.52,.91,d,0xc9bda6,a)
   for(let j=-d/2;j<=d/2;j+=4){
    let [tx,tz]=local(xx,zz,a,0,j)
    box(tx,.32,tz,.72,1.26,.72,0xd7c6ae,a,'detail')
   }
  }
 }
 for(let [i,[n,u,v]] of gaps.entries()){
  let a=i===0?0:v<180?PI:u>700?PI/2:-PI/2,off=[111,151,93,157,126,153,144,112,98,126,100][i]
  const [x,z]=point([u,v])
  bridge(x,z,a,off,i<3?15:9,58)
  let r=local(x,z,a,0,off+47);bar([x,z],r,.1,.15,10,0xb2a182)
  reserve([[x,z],r],26)
 }
 // 后海以北、城南郊野的疏密不同，街区由粗略的院落组合填充。
 const data=mask.getImageData(0,0,2200,2200).data
 const test=(x,z)=>data[4*(Math.floor((z+6700)/5)*2200+Math.floor((x+5500)/5))]
 const clear=(x,z,w,d)=>[-w,0,w].every(a=>[-d,d,0].every(b=>test(x+a,z+b)>218))
 let count=0
 // Within each block use long east-west lanes with parallel courtyard entrances.
 // Plot sizes are estimates. The clearance grid protects the traced roads and lakes.
 for(let z=-5340;z<3320;){
  const depth=26+rand()*10,mid=z+depth/2
  let run=0
  for(let x=-4110;x<3870;){
   const cell=20+rand()*10,xx=x+cell/2
   x+=cell
   if(!clear(xx,mid,cell*.49,depth*.5)){run=0;continue}
   const sparse=mid>83&&(Math.abs(xx)>2110||mid>1960)
   const density=Math.sin(xx*.011+mid*.009)*.25+Math.cos(mid*.024)*.24
   if(rand()<(sparse?.59+density*.63:.039)){run=0;continue}
   // Short alleys open to the next lane rather than running through every block.
   if(run>7&&rand()>.45){x+=3.2;run=0}
   const k=Math.floor(rand()*3),h=.84+rand()*.35
   asset('Yard'+k,xx,0,mid,0,(cell-.69)/20,h,(depth-3.9)/28,.72+rand()*.47)
   stain(c,xx,mid,cell-.35,depth-3.33,'#897d68')
   stain(c,xx,mid+depth*.49,cell+.12,2.95,'#c1ae91')
   if(rand()>.44)tree(xx+(rand()-.5)*4,mid+rand()*3,6+rand()*6)
   count++;run++
  }
  z+=depth
 }
 for(let j=0;j<85000;j++){
  const x=rand()*10700-5350,z=rand()*10600-6500,s=test(x,z)
  if(s===85||s===255&&rand()>.964||!s&&(Math.abs(x)>4140||z< -5650||z>3440)&&rand()>.79)
   tree(x,z,5+rand()*11)
 }
 for(let [n,w,...a] of roads){
  if(w<14||n.startsWith('前门'))continue
  segments(line(a),(p,q,len,ang)=>{
   for(let s of [-1,1])for(let j=15;j<len-10;j+=14+rand()*10){
    let [x,z]=local(...p,ang,j,s*(w/2+3.5))
    if(test(x,z)&&rand()>.19)tree(x,z,7+rand()*6)
   }
  })
 }
 for(let [x,z] of [[X(589),Z(519)],[X(561),Z(769)]]){
  let b=x===X(589)
  path(c,Array.from({length:42},(_,i)=>[x+(b?116:35)*Math.sin(i*PI/21),z+(b?132:46)*Math.cos(i*PI/21)]),'#576e45')
  for(let i=0;i<(b?100:14);i++){let a=i*2.4,r=b?93+rand()*20:25;tree(x+r*Math.sin(a),z+r*Math.cos(a),9+rand()*8)}
 }
 path(c,line([589,531,589,573]),'#c6b494',11)
 // 低洼林地和坛墙内的树丛
 for(let i=0;i<7100;i++){
  const [x,z]=point([680+rand()*205,1153+rand()*271])
  if(test(x,z)===85&&Math.abs(x-X(803))>18&&Math.sin(x*.013)+Math.cos(z*.017)>-.85)tree(x,z,8+rand()*10)
 }
 // 地面按米制坐标烘焙，保留短距离的路基和铁轨几何。
 const tex=new T.CanvasTexture(c.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const floor=new T.Mesh(new T.PlaneGeometry(11000,11000),finish(new T.MeshLambertMaterial({map:tex}),true))
 floor.rotation.x=-PI/2;floor.position.z=-1200;floor.receiveShadow=true;scene.add(floor)
 const far=new T.Mesh(new T.PlaneGeometry(70000,70000),new T.MeshLambertMaterial({color:0x9eaa7d}))
 far.rotation.x=-PI/2;far.position.y=-12;scene.add(far)
 return count
}
