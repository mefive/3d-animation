import {asset} from './models.js'
import {shops,yards,tracks} from '../assets/plan.json'
import {X,Z,point,line} from './atlas.js'
import {PI,box,mesh,ring,tree,rand,pick,hall,bar,segments,ink,local} from './shapes.js'
import {cutGate} from './fort.js'
import {forbidden} from './terrain.js'
const {stone,red,white,grey,wall,green,gold,blue,pillar}=ink
const put=(u,v,...args)=>hall(X(u),Z(v),...args)
function enclosure(l,t,r,b,h=4,c=red,gate=9){
 let z=Z(t),x=X(l),w=X(r)-x,d=Z(b)-z
 for(let k of [0,1]){
  for(let s of [-1,1]){
   let cx=x+w/2+s*(w+gate)*.25
   box(cx,0,z+d*k,(w-gate)*.5,h,2,c)
   box(cx,h,z+d*k,(w-gate)*.5,.6,2.7,grey)
  }
  box(x+w*k,0,z+d/2,2,h,d,c);box(x+w*k,h,z+d/2,2.7,.6,d,grey)
 }
}
function terrace(x,z,w,d,h){
 for(let i=0;i<3;i++){
  let b=h*i/3,rw=w-6*i,rd=d-5*i
  box(x,b,z,rw,h/3,rd,0xdbcbb4)
  for(let side of [-1,1]){
   box(x+side*(rw/2-.5),b+h/3,z,.5,.75,rd,white)
   box(x,b+h/3,z+side*(rd/2-.5),rw,.75,.5,white)
  }
 }
}
function archway(x,z,a,wide=false){
 let pos=wide?[-16.5,-11,-5.6,5.6,11,16.5]:[-10,-4,4,10]
 const put=(u,v,y,w,h,d,c)=>{let [xx,zz]=local(x,z,a,u,v);box(xx,y,zz,w,h,d,c,a)}
 for(let i=0;i<pos.length;i++){
  let u=pos[i],h=wide?(Math.abs(u)<6?12.7:Math.abs(u)<13?10.4:9):Math.abs(u)<6?10.8:9
  put(u,0,0,1.15,1.58,1.8,stone)
  put(u,0,1,.62,h-.84,.62,0x8d3220)
  put(u,0,h,.82,.6,.82,0x998352)
  if(!i)continue
  let v=pos[i-1],mid=(u+v)/2,span=u-v,H=mid===0?h:Math.min(h,wide?(Math.abs(mid)>12?9:10.4):9)
  for(let k=0;k<4;k++)put(mid,0,H-3+k*.65,span,.49,.64,k%2?0x305250:0x74582a)
  put(mid,0,H-2.25,span*.69,1.22,.81,0x274341)
  for(let s of [-1,1]){
   for(let y of [H-2.82,H-1.7])put(mid,s*.44,y,span*.65,.071,.06,gold)
   for(let j=-2;j<=2;j++)put(mid+j*span*.13,s*.43,H-2.82,.065,1.13,.075,0xb49656)
  }
  for(let k=1;k<8;k++){
   let dx=u-k*span/8
   put(dx,0,H-.73,.25,.69,1.53,0x345046)
   put(dx,0,H-.48,.58,.17,1.76,0x927538)
   put(dx,0,H-.23,.82,.13,2,0x345046)
  }
  let [xx,zz]=local(x,z,a,mid,0)
  mesh('roof',xx,H-.3,zz,span+1.35,mid===0?2.16:1.36,3.7,wide?0x99723b:grey,a)
 }
}
function palace(){
 let x=X(663)
 segments(line(forbidden),(p,q,len,ang,i)=>{
  const u=(p[0]+q[0])/2,v=(p[1]+q[1])/2
  for(let s of [-1,1]){
   let [xx,zz]=local(u,v,ang,s*(len/4+5),0)
   box(xx,0,zz,len/2-10,10,9,red,ang)
   box(xx,10,zz,len/2-10,1.4,10,0x946449,ang)
  }
  bar(local(u,v,ang,0,-61),local(u,v,ang,0,61),0,.75,23,stone)
  put(...forbidden.slice((i-1)*2,i*2),10,23,23,18,gold,0,2)
  if(i!==3)hall(u,v,10,38,20,15,gold,ang)
 })
 for(let s of [-1,1]){
  box(x+s*45,0,Z(727)+27,12,12,62,red)
  hall(x+s*45,Z(727)+27,12,70,15,12,gold,PI/2)
  hall(x+s*45,Z(727)+54,12,21,18,17,gold,0,2)
 }
 cutGate(x,Z(727),0,101,30,12,6,red,5)
 put(663,727,12,72,34,25,gold,0,2)
 for(let [v,w,d,h] of [[702,60,32,19],[674,70,43,27],[664,31,29,19],[653,63,33,21],[638,42,23,15],[624,51,29,19],[616,21,19,12],[609,43,25,14],[592,25,18,12]]){
  let high=v===674?7.8:3.6
  terrace(x,Z(v),w+24,d+18,high)
  put(663,v,high,w,d,h,gold,0,h>=18?2:1)
 }
 // 外朝廊庑、院墙和东西配殿
 for(let v of [697,682,645,634,612,595]){
  for(let sign of [-1,1])box(sign*77,0,Z(v),77,3,1.4,red)
 }
 for(let sign of [-1,1]){
  for(let u of [27,37])for(let v of [701,716]){
   put(663+u*sign,v,0,47,23,10,grey)
   for(let k=0;k<6;k++)tree(X(663+u*sign)+rand()*60-30,Z(v)+19+rand()*11,8)
  }
  put(663+19*sign,711,0,56,31,18,gold,0,2)
  put(663+12*sign,710,0,75,13,10,gold,PI/2)
  for(let j=0;j<5;j++)put(663+sign*(15+j*5.8),720,0,47,11,7,grey)
 }
 for(let side of [-1,1]){
  for(let v of [692,660,631,602])put(663+side*13,v,0,116,13,11,gold,PI/2)
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){
   const u=663+side*(18+i*9.5),v=594+j*17
   enclosure(u-4.5,v-7,u+4.5,v+8,3,red,5)
   put(u,v-3,0,37+rand()*13,18,11+rand()*4,j===6?green:gold)
   put(u,v+6,0,29,10,7,gold)
   for(let a of [-1,1])put(u+a*3.38,v+1,0,36,11,7,i===2?grey:gold,PI/2)
   tree(X(u)+15,Z(v)+10,10)
  }
  for(let j=0;j<6;j++)put(664+side*7.6,589+j*9,0,33,12,8,gold)
 }
 // 景山与五亭
 for(let j=-2;j<=2;j++){
  const h=44-9*Math.abs(j),xx=x+j*78,zz=Z(533)+6*j*j
  for(let k=0;k<10;k++)ring(xx,zz,k*h/10,198-k*16,h/10+.3,k%3===1?0x6a7842:0x667741)
  hall(xx,zz,h,j?14:23,j?14:23,j?11:17,j?green:gold,0,j?1:2)
  for(let i=0;i<52;i++){
   let r=rand()*77+20,a=rand()*6.28
   mesh('tree',xx+r*Math.sin(a),h*(1-r/100)+5,zz+r*Math.cos(a),13,15,14,pick([0x475f2a,0x385132,0x586833]))
  }
 }
 for(let [u,v] of [[663,565],[663,494],[663,507]])put(u,v,0,48,24,19,gold)
 enclosure(626,486,702,569,3.5)
 // 太庙、社稷坛和天安门
 for(let s of [-1,1]){
  let u=663+s*24;enclosure(u-17,741,u+17,811,4)
  for(let j=0;j<3;j++){
   if(s===1) put(u,751+j*14,1,76,33,20,gold,0,j===2?2:1)
   else if(j===1)terrace(X(u),Z(771),64,64,2.5)
   else put(u,751+j*21,0,40,21,13,green)
  }
  for(let i=0;i<106;i++){
   const off=pick([-1,1])*(55+rand()*74)
   tree(X(u)+off,Z(743+rand()*62),10+rand()*6)
  }
 }
 box(x,0,Z(768),22,.12,530,stone)
 for(let [v,w,h] of [[788,61,9],[816,88,13]]){
  cutGate(x,Z(v),0,w,29,h,6,red,5)
  put(663,v,h,w*.87,32,v===816?21:15,gold,0,2)
 }
 for(let s of [-1,1]){
  box(s*216,0,Z(816),344,7,6,red)
  box(s*216,7,Z(816),344,.98,8,gold)
  cutGate(s*209,Z(831),PI/2,33,9,7,4.4,red,3)
  hall(s*209,Z(831),7,36,13,4.8,gold,PI/2)
  for(let j of [0,1]){let xx=s*(52+j*10);ring(xx,Z(824),0,1.6,10,white);ring(xx,Z(824),9,3,1,stone)}
 }
 box(0,0,Z(821),406,.32,16,0x527774)
 for(let i=-3;i<=3;i++){
  const w=i?6:10
  box(i*14,0,Z(821),w,.58,22,white)
  for(let sign of [-1,1]){
   box(i*14+sign*(w/2-.18),.58,Z(821),.37,.77,22,white)
   for(let j=-5;j<=5;j++)box(i*14+sign*(w/2-.18),.58,Z(821)+j*2,.5,1.01,.5,white,0,'detail')
  }
 }
 cutGate(0,Z(920),0,30,9,6,4,red,3)
 put(663,920,6,33,12,4.2,gold)
 for(let s of [-1,1])box(s*66,0,Z(878),1.3,4.6,542,red)
}
function temple(){
 let x=X(803),z=Z(1248)
 for(let k of [0,1,2]){
  ring(x,z,k*2,92-k*10,2,white)
  ring(x,Z(1358),k*1.5,70-k*10,1.5,white)
 }
 ring(x,z,6,29,12,pillar)
 for(let i=0;i<3;i++){
  let d=34-i*5,y=17+i*6.5
  ring(x,z,y-1,d*.93,1.3,green);ring(x,z,y,d,.38,gold)
  ring(x,z,y+.3,d,7.8,blue,'cone')
  if(i<2)ring(x,z,y+1,d*.68,5.3,pillar)
 }
 ring(x,z,37.6,2.6,3,gold,'cone')
 for(let i=0;i<24;i++){let a=i*PI/12;ring(x+14.5*Math.cos(a),z+14.5*Math.sin(a),6,.55,11,red)}
 box(x,0,Z(1299),28,2,380,0xc7b497)
 enclosure(790,1234,816,1267,2.8)
 for(let s of [-1,1])put(803+10*s,1252,0,72,17,12,blue,PI/2)
 put(803,1267,1,38,16,13,blue);put(803,1336,0,31,29,20,blue)
 enclosure(730,1295,752,1320,4)
 put(741,1307,0,53,26,15,green)
 enclosure(551,1205,648,1420,4)
 for(let [u,v] of [[583,1241],[608,1241],[588,1272],[624,1272],[605,1363]])put(u,v,0,39,22,15,green)
 terrace(X(605),Z(1285),39,39,3)
 for(let j=-4;j<=4;j++)for(let i=0;i<9;i++)tree(X(803)+j*9,Z(1369)+i*12,13)
}
function towers(){
 for(let [u,v,h,w] of [[666,274,14,54],[667,246,12,33]]){
  cutGate(X(u),Z(v),0,w,28,h,6,v===274?red:wall)
  put(u,v,h,w+3,33,v===274?31:29,grey,0,2,v===274?red:wall)
 }
 cutGate(X(664),Z(400),0,37,12,6.3,4,red,3)
 put(664,400,6.3,40,14,6,gold)
 for(let [u,v,base] of [[589,519,25],[367,520,0]]){
  let [x,z]=point([u,v])
  if(base)for(let j=0;j<9;j++)ring(x,z,j*3,205-15*j,3,0x748052)
  let b=base?27:0
  for(let [h,d,col,type] of [[4,35,stone],[3,26,white],[2,29,white],[9,23,white],[4,22,white,'cone'],[3,12,white],[11,13,white,'cone'],[1,7,gold],[4,3,gold,'cone']]){
   ring(x,z,b,d,h,col,type);b+=h
  }
  for(let k=0;k<2;k++)put(u,v+7+k*6,0,30,15,11,k%2?green:gold)
 }
 for(let j=0;j<6;j++)put(841,172+9*j,0,41,18,15+j%2*4,gold,0,2)
 for(let s of [-1,1])for(let j=0;j<4;j++)put(841+s*8,172+13*j,0,46,15,11,grey,PI/2)
 for(let i=0;i<2;i++){
  let x=X(470+i*3),z=Z(818)
  for(let j=0;j<12;j++){ring(x,z,j*2.7,10-j*.5,2.4,0x988567);ring(x,z,j*2.7+2.38,12-j*.55,.45,grey)}
 }
 for(let [u,v] of [[429,545],[870,568],[760,828],[518,827],[596,827],[663,931]])archway(X(u),Z(v),u===663?0:PI/2)
}
function qianmen(){
 asset('Paifang',0,.31,Z(997))
 asset('Inscription',0,.31,Z(997))
 asset('Station',185,0,Z(968))
 for(const [i,x,z,a] of shops)asset('Shop'+i,x,.05,z,a)
 for(const [i,x,z,a] of yards)asset('Yard'+i,x,0,z,a)
 for(let side of [-1,1]){
  const x=side*12.52
  for(let z=262;z<1057;z+=25){
   ring(x,z,0,.21,8.42,0x57473a)
   ring(x,z,0,.33,1.23,0x413932)
   for(const h of [7.38,8.07]){
    box(x,h,z,2.45,.12,.14,0x402d22)
    for(let j of [-1,-.54,.54,1]){
     ring(x+j,z,h,.16,.22,0xcab99b, 'round')
     if(z>262)box(x+j,h+.18,z-12.5,.028,.03,25,0x393635)
    }
   }
   bar([x,z],[side*2.05,z],7.02,.047,.059,0x342e27)
  }
  for(let z=-150;z<170;z+=28){
   ring(side*65,z,0,.24,7.81,0x393b37)
   bar([side*65,z],[side*56,z],7,.08,.11,0x5c5750)
  }
  for(let i=1;i<tracks.length;i++){
   let [x,z]=tracks[i-1],[u,v]=tracks[i]
   let a=Math.atan2(u-x,z-v)
   for(let t of [-.72,.72]){
    const offset=Math.cos(a)*t,depth=Math.sin(a)*t
    bar([side*(x+offset),z+depth],[side*(u+offset),v+depth],.3,.091,.11,0x4c4840,.055)
   }
   if(i>1)bar([side*x,z],[side*u,v],.212,.087,13,0x847e74,.61)
   bar([side*x,z],[side*u,v],6.925,.041,.042,0x352f29,.015)
  }
  for(let z=266;z<642;z+=2.4){
   if(Math.abs(z-Z(1025))<7)continue
   box(side*13.86,0,z,4.31,.39,2.398,0xb4a68f,0,'detail')
   box(side*11.79,.20,z,.32,.24,2.363,0x81776a,0,'detail')
  }
  for(let j=0;j<12;j++)tree(side*(70+j*14),-22,9+rand()*5)
  for(let j=0;j<27;j++)tree(side*(35+rand()*19),284+j*14,8+rand()*6)
  for(let j=0;j<5;j++)tree(side*(20+j*6),32,6+rand()*3)
  // Keep the central approach clear, including the two flanking tram lines.
  box(side*26.2,.014,80,48,.18,138,0xaea18b)
  for(let j=0;j<8;j++){
   const xx=side*(138+j*10)
   box(xx,.1,55,.27,4.1,.27,0x414341)
   box(xx,4.27,55,10,.14,7,0x585754)
  }
 }
 for(let k=0;k<38;k++){
  let xx=X(726+Math.floor(k/7)*21.6+rand()*4),zz=Z(847+(k%7)*10.5+rand()*4)
  let ht=7+rand()*8,w=29+rand()*48;box(xx,0,zz,w,ht,21,0xb29b7c,0,'filler')
  mesh('house',xx,ht,zz,w+2,6,22,k%3?grey:0x8e4936)
 }
}
export function landmarks(){palace();temple();towers();qianmen()}
