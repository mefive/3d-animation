import {asset} from './models.js'
import {gates,gaps,inner,outer,point,line,X,Z} from './atlas.js'
import {PI,box,mesh,bar,ink,local,segments} from './shapes.js'
const {wall,white,grey,stone}=ink
const dir={南:0,北:PI,西:-PI/2,东:PI/2}
export function cutGate(x,z,a,w,d,h,r,col,doors=1,height=null,square=false){
 function block(u,v,y,bw,bd,bh,cl){
  let [xx,zz]=local(x,z,a,u,v);box(xx,y,zz,bw,bh,bd,cl,a)
 }
 let left=-w/2,step=1.52*r
 for(let i=0;i<doors;i++){
  let center=(i-(doors-1)/2)*step,edge=center-r/2,span=edge-left
  block(left+span/2,0,0,span,d,h,col)
  block(left+span/2,0,0,span,d+1,.78,stone)
  let [xx,zz]=local(x,z,a,center,0),spring=height?height-(square?0:r/2):Math.min(4,h*.4)
  if(!square)mesh('arch',xx,spring,zz,r,r,d,col,a)
  const top=spring+(square?0:.675*r)
  if(h>top)block(center,0,top,r,d,h-top,col)
  if(square)block(center,0,spring,r+.88,d+.15,.33,0x62402c)
  const lintel=spring+(square?.36:.5*r)
  if(h-lintel>.74)block(center,d/2+.1,lintel+.12,r*.54,.23,Math.min(.87,h-lintel-.22),white)
  left=edge+r
 }
 block((left+w/2)/2,0,0,w/2-left,d,h,col)
 block((left+w/2)/2,0,0,w/2-left,d+1,.78,stone)
 block(0,0,h-.38,w+1,d+1,.4,0xbbb29d)
 for(let sign of [-1,1])block(0,sign*(d/2-.3),h,w,.68,.84,col)
}
// Height and base dimensions, metres. Unmeasured segments and roof overhangs are estimates.
// Width, depth, height, opening width and height, upper building width, depth, height.
export const metrics=[
 [95,31.45,14.7,7,8.1,47,23.5,28.95],
 [43.45,28.55,10.2,6,5.6,31.5,16.83,20.9],
 [38,24,12,5.4,6.7,31,18.5,22],
 [39.9,26.4,11.7,5.65,6.50,31.5,15.3,22],
 [38,25.9,12.6,5.4,6.7,32,19,22],
 [36,24,12,5.4,6.7,0,0,0],
 [40.9,28.6,10.75,5.4,6.7,32,15.6,22],
 [38,24,12,5.4,6.7,31,18.5,22],
 [38,24,12,5.4,6.7,31,18.5,22],
 [28.3,13.7,8.30,5.1,5.7,24,10.5,18],
 [22,14,8.5,5.8,6.5,16,9,6.5],
 [22,14,8.5,5.8,6.5,16,9,6.5],
 [24.2,16.2,7.15,5,5.4,18,10,17.6],
 [24,14,9,5.9,6.8,0,0,0],
 [14.9,15,5.80,3.65,4.5,11.2,5.5,5.2],
 [14.9,15,5.50,3.65,4.5,11.2,5.2,5.2]]
// Walled approaches follow surviving evidence. Deshengmen has a longer enclosure.
// Half-width, depth, platform width, depth, height, building width, depth, height.
const courts={
 2:[40,75,35,20,12,30,15,17],
 4:[41,72,36,19,12,31,14,17],
 5:[41,122,39.5,20,12.6,34,12,19.3],
 6:[41,78,37,19,12,32,15,17],
 7:[39,66,33,17,11,0,0,0],
 9:[21,36,19.5,9.7,7.85,12.8,6.5,8],
 10:[19.5,23,25,9,9.5,0,0,0],
 11:[16,29,21,9,9,13,6,7.1],
 12:[17,39,20,10,8.8,13,6,7.8],
 13:[12,39.5,19,9,8,0,0,0],
 14:[13.75,15.5,15.5,6.6,5.8,9,4.6,4.7],
 15:[15,14.5,16,6.6,5.8,9,4.6,4.7]}
function ramp(x,z,a,h,w,d,index){
 const len=4.5*h
 for(let k of [-1,1]){
  if(index>=14&&k===1)continue
  // 西直门南侧与崇文门西侧各有一个通行缺口
  if(index===6&&k===1||index===1&&k===-1)continue
  const [u,v]=local(x,z,a,k*(w*.42+len*.5),-d*.5-2.7)
  mesh('ramp',u,0,v,len,h,5.2,0x756f63,k===1?a:a+PI)
  for(let j=0;j<17;j++){
   const [m,n]=local(u,v,a,k*((j+.5)*len/17-len*.5),-2.36)
   box(m,(1-(j+1)/17)*h,n,len/17+.01,h/17+.91,.51,wall,a,'detail')
  }
  const [m,n]=local(x,z,a,k*w*.37,-d*.5-2.65)
  box(m,0,n,w*.14,h,5.42,wall,a)
 }
}
function tower(g,i){
 if(i===0){
  asset('Platform',0,0,0)
  asset('Timber',0,14.7,0)
  asset('Arrow',0,0,Z(975))
  return
 }
 let [name,u,v,side,main,arrow,enclosure]=g
 let [x,z]=point([u,v]),a=dir[side],small=i>=14||i===10||i===11
 const [w,d,h,tunnel,rise,tw,td,th]=metrics[i]
 const p=(dx,dz)=>local(x,z,a,dx,dz)
 cutGate(x,z,a,w,d,h,tunnel,wall,1,rise,i>=14)
 if(main){
  if(small)asset('SmallGate',x,h,z,a,tw/11.7,th/7.56,td/8.4)
  else if(i===12)asset('Hall3',x,h,z,a,tw/18,th/17.6,td/10)
  else if(i===3)asset('EastHall',x,h,z,a)
  else if([1,6,9].includes(i))asset('OldHall',x,h,z,a,tw/31.5,th/22,td/15.3)
  else asset('Hall5',x,h,z,a,tw/34,th/22,td/20)
  ramp(x,z,a,h,w,d,i)
 }
 if(i===3){
  // 东直门铁路道口。按旧图的轨道位置安放栏杆和道口房，间距为估值。
  const crossing=(u,v,key)=>{
   const [xx,zz]=p(u,51+v+.04*u)
   asset(key,xx,.04,zz,a-.04)
  }
  for(const sign of [-1,1]){
   crossing(sign*9.7,5,sign<0?'Barrier0':'Barrier1')
   for(let j=0;j<8;j++)crossing(sign*10.3+(sign<0?-4.76:0)+sign*4.76*j,5,'Fence1')
  }
  crossing(13,7.1,'Booth')
 }
 if(!courts[i])return
 const [radius,reach,pw,pd,ph,aw,ad,ah]=courts[i]
 const far=reach+pd/2
 const [xx,zz]=p(0,far)
 const thickness=i>=9?3.5:6
 if(enclosure){
  for(let sign of [-1,1]){
   const outerPt=p(sign*radius,reach*.69),corner=p(sign*(radius-thickness*.9),reach),edge=p(sign*(pw*.5-.6),reach)
   let start=p(sign*radius,0)
   if(i<9){
    const offset=26,[sx,sz]=p(sign*radius,offset)
    cutGate(sx,sz,a+PI/2,16,thickness,h*.94,5.6,wall)
    bar(start,p(sign*radius,offset-7.9),0,h*.94,thickness,wall)
    start=p(sign*radius,offset+7.9)
    if(i===6&&sign===1||i===7&&sign===-1)
     asset('SmallGate',sx,h*.94,sz,a+PI/2,.74,.73,.62)
   }
   segments([start,outerPt,corner,edge],(q,r)=>{
    bar(q,r,0,h*.94,thickness,wall,1.8)
    bar(q,r,h*.94,.34,thickness+.45,stone,2)
   })
  }
 }
 if(i<9)box(xx,0,zz,pw,ph,pd,wall,a)
 else{
  const passage=i===9?[5.2,6.2]:i>=14?[3.65,4.47]:[5,5.55]
  cutGate(xx,zz,a,pw,pd,ph,passage[0],wall,1,passage[1])
 }
 if(arrow){
  const spec=i===5?['BarbicanNorth',34,12,19.3]:i>=14?['SideTower',9,4.6,4.7]:i>=9?['OuterLookout',12,7,7]:['Lookout',32,16,17]
  const [name,width,depth,height]=spec
  asset(name,xx,ph,zz,a,aw/width,ah/height,ad/depth)
 }
}
export const cuts=[...gates.map(([n,u,v],i)=>[X(u),Z(v),i===0?67:i>=9?5:11]),...[[185.8,975],[900,1430],[1032,950],[1113,962]].map(([u,v])=>[X(u),Z(v),7]),...gaps.map(([n,u,v])=>[X(u),Z(v),n==='和平门'?24:12])]
export function fortifications(){
 for(const path of [inner,outer]){
  const big=path===inner
  segments(big?line(path):line(path).reverse(),(p,q,len,a)=>{
   const midX=(p[0]+q[0])/2,midZ=(p[1]+q[1])/2
   const [section,h,depth,top,pitch]=big?['Wall',12,18,18,119]:
    midZ<40?midX<0?['WallShort',7.15,15,11,165]:['WallEast',7.15,13.3,10.4,170]:
    midZ>3000&&Math.abs(p[0]-q[0])>Math.abs(p[1]-q[1])?['WallSouth',6.18,11.8,9.9,262]:
    midX<0?['WallWest',7.68,7.8,4.48,211]:['WallEast',7.15,13.3,10.4,200]
   const sub=(l,r)=>{
    if(r-l<1)return
    let [x,z]=local(...p,a,(l+r)/2,0)
    // Inner and outer walls use the same modular coursing at different section sizes.
    box(x,0,z,r-l+.24,h-.06,top-.22,wall,a)
    const n=Math.ceil((r-l)/18),step=(r-l)/n
    for(let i=0;i<n;i++){
     const [wx,wz]=local(...p,a,l+(i+.5)*step,0)
     asset(section,wx,0,wz,a+PI,step/18,1,1,.92+.055*Math.sin(i*.52))
    }
    for(let j=55;j<r-l-38;j+=pitch){
     const [xx,zz]=local(x,z,a,j-(r-l)/2,-depth*.5-2)
     const width=big?15:10
     box(xx,0,zz,width,h,big?8:5,wall,a)
     box(xx,h,zz,width+.35,.34,big?8.32:5.35,stone,a)
     for(let j=-3;j<=3;j++){
      const [u,v]=local(xx,zz,a,j*width/7,big?-3.34:-2)
      box(u,h+.32,v,width/9,1.17,.94,wall,a,'tooth')
     }
    }
   }
   let start=0
   let slots=[]
   for(let [x,z,w] of cuts){
    let dx=x-p[0],dz=z-p[1],d=dx*Math.cos(a)-dz*Math.sin(a)
    if(Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<18&&d+w>0&&d-w<len)slots.push([d-w,d+w])
   }
   for(let [l,r] of slots.sort((u,v)=>u[0]-v[0])){sub(start,l);start=Math.max(start,r)}
   sub(start,len)
  })
 }
 gates.forEach(tower)
 for(let [n,u,v] of gaps.slice(0,3)){
  const a=n==='和平门'?0:PI/2
  cutGate(X(u),Z(v),a,n==='和平门'?48:25,18,12,n==='和平门'?7.8:8.8,wall,n==='和平门'?2:1)
 }
 asset('Corner',X(1035),0,Z(934))
 box(X(1035),0,Z(155),32,13,28,wall,3*PI/4)
 asset('Lookout',X(1035),13,Z(155),3*PI/4,.94,.97,1.21)
 // Outer corner towers were lost before 1951. The SE platform survived until the early 1950s.
 box(X(1100),0,Z(1456),18,7,16,wall,.11)
}
