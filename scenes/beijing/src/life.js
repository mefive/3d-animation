// 路面交通以米和秒计。车沿电车线行驶，行人和自行车各走独立的平行路线。
import * as T from 'three'
import plan from '../assets/plan.json'
import {pool} from './models.js'
import {X,Z} from './atlas.js'
const {sin,cos,PI,hypot,atan2}=Math,TAU=PI*2
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const axisX=v(1,0,0),axisY=v(0,1,0),axisZ=v(0,0,1)
const rot=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a)
const mod=(t,n)=>((t%n)+n)%n
const track=plan.tracks
export const runLength=track.at(-1)[2]
export function tramPoint(s,side){
 const d=T.MathUtils.clamp(s,0,runLength)
 let i=1
 while(i+1<track.length&&d>track[i][2])i++
 const [x,z,a]=track[i-1],[u,w,b]=track[i]
 const f=(d-a)/(b-a)
 return [side*(x+(u-x)*f),z+(w-z)*f]
}
export function trainPose(d,side){
 const [x,z]=tramPoint(d,side)
 const [a,b]=tramPoint(d-3,side),[c,e]=tramPoint(d+3,side)
 return [x,z,atan2(a-c,b-e)+(side<0?PI:0)]
}
// Solve for the bend at the elbow or knee, given two bone lengths and the fixed end points.
function bend(a,b,r,l,guide){
 const delta=b.clone().sub(a),length=Math.max(.0001,delta.length())
 delta.multiplyScalar(1/length)
 guide.addScaledVector(delta,-guide.dot(delta)).normalize()
 const t=(r*r-l*l+length*length)/(2*length)
 return a.clone().addScaledVector(delta,t).addScaledVector(guide,Math.sqrt(Math.max(0,r*r-t*t)))
}
const routes=[
 // 两端为人工描线中的路口，街道两边相向通行。路线细节为生活场景示意。
 [427,572,427,820,17],[875,405,870,565,18],[870,575,869,829,19],
 [869,839,870,945,19],[664,403,664,481,16],[666,279,664,394,17],
 [428,575,428,694,18],[872,569,1031,570,16],[427,826,519,827,12],
 [780,835,865,835,21],[667,276,789,278,16],[280,257,375,260,18],
 [275,539,421,543,17],[666,1116,663,1417,22],[665,398,784,399,14],
 [427,269,427,397,17],[866,569,783,569,15],[429,958,429,998,16],
 [264,932,427,937,10],[442,938,525,937,10],[682,938,857,939,10],
 [1030,251,882,251,17],[420,399,274,396,14],[378,399,554,398,14],
 [318,541,319,665,10],[528,831,528,945,12],[681,980,785,981,11],
 [425,1115,585,1116,17],[183,1108,365,1110,18],[734,1090,842,1100,12],
 [793,153,792,272,16],[793,285,790,395,16],[375,222,377,258,13],
 [428,548,428,564,14],[870,579,870,688,12],[878,274,878,253,14],
 [655.9,945,655.9,971,10],[670.1,945,670.1,971,10],[664,830,684,831,23],
 [645,831,628,831,20],[568,831,540,827,12],[755,836,714,829,12]
]
function streets(){
 const paths=[]
 const add=(x,z,u,w,width,style='street')=>{
  const len=hypot(u-x,w-z),dx=(u-x)/len,dz=(w-z)/len
  paths.push({x,z,u,w,len,dx,dz,width,style,heading:atan2(-dx,-dz)})
 }
 for(let [i,r] of routes.entries()){
  // Duplicate segments are only listed once.
  if([6,23,34,40,41].includes(i))continue
  let [x,z,u,w,d]=r;add(X(x),Z(z),X(u),Z(w),d)
 }
 // 两座楼之间和车站广场。
 for(let k of [-1,1]){
  add(k*18,137,k*17,20,14,'square')
  add(k*58,133,k*58,-36,12,'square')
 }
 add(81,140,259,140,13,'square')
 return paths
}
export function streetLife(scene){
 const batches=new Map()
 const matrix=new T.Matrix4(),size=v(1,1,1)
 const lanes=streets(),mobile=matchMedia('(pointer:coarse)').matches
 const geoLimit=mobile?190:300
 const peopleLimit=mobile?60:115
 const group=new T.Group();scene.add(group)
 function add(name,pos,q,scale=1,yScale=scale){
  if(!batches.has(name)){
   const ob=pool(name,name==='Tram'?12:512)
   ob.castShadow=true;ob.frustumCulled=false
   ob.instanceMatrix.setUsage(T.DynamicDrawUsage)
   group.add(ob);batches.set(name,ob);ob.count=0
  }
  const ob=batches.get(name)
  if(ob.count>=ob.instanceMatrix.count)return
  matrix.compose(pos,q,size.set(scale,yScale,scale))
  ob.setMatrixAt(ob.count++,matrix)
 }
 function limb(id,a,b,s){
  const d=b.clone().sub(a),l=d.length()
  if(l<.0001)return
  add('Limb'+id,a,new T.Quaternion().setFromUnitVectors(axisY,d.normalize()),s,l)
 }
 const actors=[]
 let sec=0,visible=0,trams=0,closest=null
 const frustum=new T.Frustum(),vp=new T.Matrix4(),bounds=new T.Sphere(v(),2.8)
 function schedule(cam,k,x,z,a,c,phase,velocity,time){
  let d=hypot(cam.x-x,cam.z-z,cam.y-1)
  if(d>geoLimit)return
  bounds.center.set(x,1,z)
  if(!frustum.intersectsSphere(bounds))return
  actors.push({k,x,z,a,c,phase,velocity,time,d})
 }
 function person({k,x,z,a,c,phase,velocity,time,d}){
  const walk=k===0,s=.957+.077*Math.abs(sin(phase*96))
  const q=rot(axisY,a),origin=v(x,Math.abs(x)>11.8&&Math.abs(x)<16&&z>267&&z<640?.391:.315,z)
  const pt=(right,forward,up)=>v(right,up,-forward).applyQuaternion(q).add(origin)
  const cycle=phase+time*(walk?velocity*PI/.66:velocity*TAU/5.4)
  const hip=walk?s*(.923-.034*cos(cycle*2)):.983
  const u=pt(walk?.018*sin(cycle):0,walk?0:-.122,hip)
  const body=q.clone().multiply(rot(axisX,walk?-.036:-.31)).multiply(rot(axisZ,.057*cos(cycle)))
  add('Person'+c,u,body,s)
  if(k){
   add('Bicycle',origin,q)
   if(k===2)add('Rickshaw',origin,q)
   const roll=q.clone().multiply(rot(axisX,-time*velocity/.35))
   for(let [xx,yy] of k===2?[[0,.55],[-.635,-1.03],[.635,-1.03]]:[[0,.55],[0,-.54]])add('Wheel',pt(xx,yy,.35),roll)
  }
  for(const side of [-1,1]){
   const phi=cycle+(side===1?PI:0)
   const shoulder=u.clone().add(v(side*.175,.427,walk?0:-.13).multiplyScalar(s).applyQuaternion(q))
   const wrist=walk?pt(side*.223*s,(-.25*cos(phi)+.087)*s,(.86+.04*sin(phi))*s):pt(side*.251,.306,1.052)
   const elbow=bend(shoulder,wrist,.289*s,.268*s,v(side*.5,-.8,1).applyQuaternion(q))
   limb(c,shoulder,elbow,s);limb(6,elbow,wrist,s)
   if(d<90)add('Hand',wrist,q,s)
   let foot
   if(walk){
    const t=mod(phi/TAU,1)
    foot=pt(side*.09,t<.5?.33-1.32*t:-.33*cos(TAU*(t-.5)),.051+.13*Math.max(0,-sin(phi)))
   }else foot=pt(side*.138,.172*sin(phi),.385+.172*cos(phi))
   const h=u.clone().add(v(side*.094,0,0).applyQuaternion(q))
   const knee=bend(h,foot,.468*s,.449*s,v(0,.26,-1).applyQuaternion(q))
   limb(7+c%3,h,knee,s);limb(7+c%3,knee,foot,s)
   if(d<155)add('Shoe',foot,q,s)
  }
 }
 function generate(camera,t){
  const p=camera.position
  sec=t;visible=trams=0;closest=null
  actors.length=0
  for(const ob of batches.values())ob.count=0
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(vp)
  if(p.y<870&&Math.abs(p.x)<960&&p.z<1850&&p.z>-1000){
   for(let side of [-1,1])for(let i=0;i<2;i++){
    const start=side>0?507:364
    const z=mod(start-t*side*(side>0?5.1:5.7)+i*runLength/2-(1056-runLength),runLength)+(1056-runLength)
    const [x,zz,a]=trainPose(1056-z,side)
    const distance=hypot(x-p.x,zz-p.z,p.y-2)
    if(!closest||closest.distance>distance){
     const right=v(1,0,0).applyQuaternion(camera.quaternion)
     closest={distance,pan:T.MathUtils.clamp(((x-p.x)*right.x+(zz-p.z)*right.z)/Math.max(2,distance),-1,1)}
    }
    add('Tram',v(x,.398,zz),rot(axisY,a));trams++
   }
  }
  if(p.y<geoLimit){
   if(Math.abs(p.x)<geoLimit+30&&p.z>185-geoLimit&&p.z<1040+geoLimit){
    for(let [k,x,z,speed,c,phase] of plan.actors){
     if(z<=268)continue
     if(Math.abs(x)===11.68)x=Math.sign(x)*11.06
     const length=k?805:444
     // Each loop has a constant headway on each lane. Keep wheels and feet off the columns.
     if(k&&Math.abs(x)===8.35)k=phase<1.65?2:1
     for(let run=0;run<(k?2:1);run++){
      const zz=219+mod(z+run*length/2-219-speed*t,length)
      schedule(p,k,x,zz,speed>0?0:PI,c,phase,Math.abs(speed),t)
     }
    }
    for(let side of [-1,1]){
     for(let j=0;j<20;j++){
      let z=275+mod(5.91*j-t*side*.85,132)
      const x=side*(j%2?14.98:9.28)
      if(j%2===1)schedule(p,0,x,z,side===1?0:PI,(j+2)%6,j*.826,.85,t)
     }
    }
   }
   for(let [i,path] of lanes.entries()){
    const {x,z,u,w,len,dx,dz,width,heading,style}=path
    if(p.x<Math.min(x,u)-geoLimit||p.x>Math.max(x,u)+geoLimit||p.z<Math.min(z,w)-geoLimit||p.z>Math.max(z,w)+geoLimit)continue
    const n=Math.max(2,Math.floor(len/(style==='square'?11:29)))
    for(let j=0;j<n;j++)for(let side of [-1,1]){
     const r=Math.abs(sin(j*7+i*17+side*3.13)),bike=j%3===0
     const k=bike?(j%9===0?2:1):0,speed=bike?3.78:1.19
     const at=mod((j+.72*r)*len/n+side*speed*t,len)
     const lateral=(bike?.29:.43)*width*side
     schedule(p,k,x+dx*at-dz*lateral,z+dz*at+dx*lateral,heading+(side===1?0:PI),(j+i)%6,r*6.28,speed,t)
    }
   }
   actors.sort((a,b)=>a.d-b.d)
   for(const actor of actors.slice(0,peopleLimit)){person(actor);visible++}
  }
  for(const ob of batches.values()){
   ob.visible=ob.count>0;ob.castShadow=p.y<240
   if(ob.visible){
    ob.instanceMatrix.clearUpdateRanges()
    ob.instanceMatrix.addUpdateRange(0,ob.count*16)
    ob.instanceMatrix.needsUpdate=true
   }
  }
 }
 return {generate,active:()=>visible+trams>0,stats:()=>({people:visible,trams,time:sec,closest})}
}
