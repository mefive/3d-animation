import * as T from 'three'
export const stops=[0,17,29,42]
export const duration=49
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export function ease(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
// seconds, horizontal distance, elevation, axial coordinate, yaw, pitch, roll, fov, lens shift
const path=[
 [0,34,0,26,.737,.006,-.49,40,.19],
 [5,25,1.5,24,.692,-.04,-.39,43,.13],
 [10,8,1.8,16,.395,-.091,-.14,51,.03],
 [14,1,.25,5,.164,-.046,-.041,59,0],
 [17,.055,.025,.75,.056,-.024,0,63,0],
 [19,.003,.008,.219,.012,-.015,0,66,0],
 [21,0,0,-.081,0,0,0,68,0],
 [25,.01,-.009,-.763,0,.01,.035,69,0],
 [28,0,0,-1.308,0,0,0,68,0],
 [29,0,0,-1.392,0,0,0,68,0],
 [31,0,0,-1.626,0,0,0,70,0],
 [35,.002,.004,-2.275,.02,-.036,.016,80,0],
 [38,.008,-.148,-2.516,.017,-.21,.021,87,0],
 [42,.012,-.426,-2.553,.035,-.387,.025,93,0],
 [49,.027,-.864,-2.925,.058,-.424,.036,95,0]]
export function sample(t){
 let i=0
 while(i<path.length-2&&t>path[i+1][0])i++
 const a=path[i],b=path[i+1],dt=b[0]-a[0],f=clamp((t-a[0])/dt)
 function slope(j,k){
  let l=path[j-1],m=path[j],r=path[j+1]
  if(!l||!r)return 0
  const u=(m[k]-l[k])/(m[0]-l[0]),v=(r[k]-m[k])/(r[0]-m[0])
  return u*v>0?2*u*v/(u+v):0
 }
 return a.map((n,k)=>n+(b[k]-n)*f*f*(3-2*f)+dt*f*(1-f)*((1-f)*slope(i,k)-f*slope(i+1,k)))
}
export function pose(t,w,h){
 const [,x,y,z,yaw,pitch,roll,fov,shift]=sample(t),portrait=1-ease(.65,1.34,w/h)
 const pos=new T.Vector3(x,y,z)
 const rot=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'))
 const k=shift/.19
 return {pos,rot,fov:fov+portrait*(30*k+14*ease(29,38,t)),dx:shift*(1-portrait*.86),dy:portrait*.18*k}
}
export function constrain(pos,old,doors){
 const r=Math.hypot(pos.x,pos.y),z=pos.z,prior=old.z
 const wall=z<-30?7.36:7.83
 if(z>0&&prior>=0){pos.clampLength(0,110);return}
 if(z< -1.52&&prior<=-1.52){
   if(r<.083 && z> -1.95)return
   if(r>wall){pos.x*=wall/r;pos.y*=wall/r}
   // Match the sloped end cap, leaving a clear path back to the hatch.
   const cap=1.55+Math.min(r,.58)*.11+Math.max(0,Math.min(r,2)-.58)*.49+Math.max(0,r-2)*.16
   pos.z=clamp(z,-46.5,-cap)
   return
 }
 // Crossing the narrow airlock from either end requires alignment.
 if(r>.083&&(prior>0||prior<-1.52)){pos.copy(old);return}
 if(r>.083){pos.x*=.083/r;pos.y*=.083/r}
 for(const door of doors)if((z-door.z)*(prior-door.z)<=0 && door.open<.91)pos.z=prior
}
