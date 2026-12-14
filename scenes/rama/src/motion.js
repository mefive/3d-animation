import * as T from 'three'
import {clamp} from './flight.js'
import {tau,polar,point,openSea,surface,wave,distance2D} from './atlas.js'
const V=T.Vector3,eye=.00186
export const gravity=(r,period)=>r*1000*(tau/period)**2
// In the co-rotating frame: centrifugal acceleration and -2 Omega cross v.
// Axes, velocities and times use km, km/s and seconds respectively.
export function acceleration(p,v,period){
 const w=tau/period
 return new V(w*w*p.x+2*w*v.y,w*w*p.y-2*w*v.x,0)
}
// Limit combined input without normalizing away partial stick deflection.
export function movement(keys,pad={x:0,y:0,z:0},flying=true){
 return new V(
   +keys.has('d')-keys.has('a')+pad.x,
   flying?+keys.has('e')-keys.has('q')+pad.y:0,
   +keys.has('s')-keys.has('w')+pad.z
 ).clampLength(0,1)
}
export function simulate(barriers){
 const groups=new Map()
 for(const b of barriers){
   b.sin=Math.sin(b.a);b.cos=Math.cos(b.a)
   for(let j=Math.floor(b.z-b.d-.01);j<=Math.floor(b.z+b.d+.01);j++){
     if(!groups.has(j))groups.set(j,[])
     groups.get(j).push(b)
   }
 }
 // Each collision box is expressed in the local tangent frame of its building.
 function resolve(p,v,margin){
   for(let b of groups.get(Math.floor(-p.z))||[]){
     const z=p.z+b.z,dz=b.d+margin-Math.abs(z)
     if(dz<=0)continue
     const x=p.x*b.cos+p.y*b.sin-b.x,dx=b.w+margin-Math.abs(x)
     if(dx<=0)continue
     const y=p.y*b.cos-p.x*b.sin+b.r,dy=b.h+margin-Math.abs(y)
     if(dy<=0)continue
     let n,delta=Math.min(dx,dy,dz)
     if(delta===dx)n=new V(b.cos,b.sin,0).multiplyScalar(Math.sign(x)||1)
     else if(delta===dy)n=new V(-b.sin,b.cos,0).multiplyScalar(Math.sign(y)||1)
     else n=new V(0,0,Math.sign(z)||1)
     p.addScaledVector(n,delta+.00001);v.addScaledVector(n,-Math.min(0,v.dot(n)))
   }
 }
 const state={mode:'fly',period:240,air:1,grounded:false,step:0,speed:0,v:new V(),pos:new V(),water:false}
 function set(mode,p){
   state.mode=mode;state.pos.copy(p);state.v.set(0,0,0);state.step=0;state.grounded=false;state.shore=false
   state.stairs=false;state.speed=0
   const [a,r,z]=polar(p)
   if(mode==='walk'||mode==='boat'){
     const landing=clamp(z,3.24,46.75)
     state.mode=openSea(a,landing)?'boat':'walk'
     state.pos.copy(point(a,surface(a,landing)-(state.mode==='boat'?.0045:eye),landing))
     resolve(state.pos,state.v,.00053)
     state.grounded=true
   }
 }
 function descend(){
   const [a,r]=polar(state.pos)
   state.stairs=true;state.mode='walk'
   state.stairAngle=Math.round(a*3/tau)*tau/3
   state.travel=clamp(r,.38,7.97);state.side=0;state.v.set(0,0,0)
 }
 function jump(){
   if(state.stairs||state.mode!=='walk'||!state.grounded)return
   const [a]=polar(state.pos)
   state.v.addScaledVector(point(a,1,0),-.0052);state.grounded=false
 }
 function update(dt,keys,quat,time,weather,pad){
   const {v,pos:p,mode,period,air}=state
   const running=keys.has('shift'),foot=mode==='walk',boat=mode==='boat',bike=mode==='bike'
   const axes=movement(keys,pad,!foot&&!boat)
   const input=axes.clone().applyQuaternion(quat)
   if(state.stairs){
     const speed=running?.84:.21,before=state.travel
     state.travel=clamp(state.travel-axes.z*speed*dt,.38,7.996)
     state.side=clamp(state.side+axes.x*.028*dt,-.071,.071)
     const tread=Math.round((state.travel-.384)/.008)*.008+.384
     const depth=2.34+(tread-.33)*.84+.095
     p.copy(point(state.stairAngle,state.travel,depth)).addScaledVector(point(state.stairAngle+Math.PI/2,1,0),state.side)
     state.speed=1306*Math.abs(before-state.travel)/dt||0
     if(state.travel>=7.996){set('walk',p);state.landed=true}
     return
   }
   const max=foot?(running?.020:.0054):boat?(weather.y>.52?0:running?.55:.15):bike?(running?1.7:.52):running?3.1:.88
   const sub=Math.max(1,Math.ceil(dt*120),Math.ceil(dt*v.length()/.012))
   const h=dt/sub
   for(let i=0;i<sub;i++){
     const [a,r,z]=polar(p),normal=point(a,1,0),prev=p.clone()
     if(foot||boat){
       const f=new V(0,0,-1).applyQuaternion(quat)
       f.addScaledVector(normal,-f.dot(normal)).normalize()
       const right=new V().crossVectors(normal,f).normalize()
       const desired=f.multiplyScalar(-axes.z).addScaledVector(right,axes.x).multiplyScalar(max)
       const linear=v.clone().addScaledVector(normal,-v.dot(normal))
       const drag=boat?2.7:state.grounded?15:.48
       v.addScaledVector(desired.sub(linear),1-Math.exp(-h*drag))
       if(foot)v.addScaledVector(acceleration(p,v,period),h)
       if(boat)v.addScaledVector(normal,-v.dot(normal))
     }else{
       const speed=(bike?max/Math.max(.65,Math.sqrt(air)):max)*clamp((surface(a,z)-r)*4,.082,1)
       const drag=bike?1.15*air:4.6
       v.lerp(input.clone().multiplyScalar(speed),1-Math.exp(-h*drag))
       if(bike)v.addScaledVector(acceleration(p,v,period),h)
     }
     p.addScaledVector(v,h)
     let [angle,rad,depth]=polar(p)
     if(foot||boat){
       depth=clamp(depth,3.2,46.8);p.z=-depth
       const wet=openSea(angle,depth)
       if((boat&&(!wet||distance2D(angle,depth,.12,25)<1.87))||(foot&&wet)||(foot&&Math.abs(surface(angle,depth)-surface(a,z))>.32)){
         p.copy(prev);v.set(0,0,0);state.shore=true;break
       }
       state.shore=false
       const waterHeight=boat?wave(angle,depth,time,weather.x)*(1-weather.y):0
       const ground=surface(angle,depth)-(boat?.006+.003*weather.x+waterHeight:eye)
       if(rad>=ground||boat){
         p.copy(point(angle,ground,depth))
         const n=point(angle,1,0);v.addScaledVector(n,-v.dot(n))
         state.grounded=true
       }else state.grounded=false
     }else{
       let limit=surface(angle,depth)-.003
       if(rad>limit){
         if(z<30&&depth>=30&&rad>7.5){p.z=-29.99;v.z=0;limit=7.995}
         p.copy(point(angle,limit,-p.z))
         const n=point(angle,1,0);v.addScaledVector(n,-Math.max(0,v.dot(n)))
       }
       p.z=clamp(p.z,-46.55,-1.68-.204*Math.min(rad,8)-.35*Math.sin(Math.min(1,rad/4)*Math.PI))
     }
     if(!boat)resolve(p,v,foot?.00055:.0018)
     if(!foot&&!boat&&-p.z>42.6){
       for(let k=-1;k<6;k++){
         const x=k<0?0:1.42*Math.cos(k*tau/6),y=k<0?0:1.42*Math.sin(k*tau/6)
         const radius=k<0?(-p.z-42.75)*.103:(-p.z-45.35)*.117
         const d=Math.hypot(p.x-x,p.y-y)
         if(radius>0&&d<radius+.008){
           const n=new V(p.x-x,p.y-y,0)
           if(!d)n.x=1
           n.normalize();p.addScaledVector(n,radius+.008-d);v.addScaledVector(n,-Math.min(0,v.dot(n)))
         }
       }
     }
     if(state.grounded&&foot)state.step+=p.distanceTo(prev)*1450
   }
   state.speed=v.length()*1000
   state.water=openSea(polar(p)[0],-p.z)
 }
 return {state,set,jump,update,descend}
}
