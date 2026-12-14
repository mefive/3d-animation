import * as T from 'three'
import {cities,point,polar,tau,wave} from './atlas.js'
const V=T.Vector3
const group=(parent,x=0,y=0,z=0)=>{
 const m=new T.Group();m.position.set(x,y,z);parent.add(m);return m
}
const shell=new T.MeshStandardMaterial({color:0x788e99,metalness:.24,roughness:.43})
const black=new T.MeshStandardMaterial({color:0x172531,metalness:.18,roughness:.32})
const ivory=new T.MeshStandardMaterial({color:0xe4d3aa,metalness:.22})
const hot=new T.MeshBasicMaterial({color:0xff9d43})
const ice=new T.MeshBasicMaterial({color:0x62f1ff})
const sphere=new T.SphereGeometry(1,18,12),rod=new T.CylinderGeometry(.74,1,1,8),cube=new T.BoxGeometry()
function mesh(parent,shape,mat,x,y,z,w,h,d){
 const m=new T.Mesh(shape,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
function strut(parent,mat,a,b,w){
 const from=new V(...a),to=new V(...b),v=to.clone().sub(from)
 const m=mesh(parent,rod,mat,...from.lerp(to,.5).toArray(),w,v.length(),w)
 m.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize())
 return m
}
function walker(parent,i){
 const actor=group(parent),body=group(actor),legs=[]
 mesh(body,sphere,black,0,1.8,0,1.19,.81,1.19)
 mesh(body,sphere,i%2?shell:ivory,0,2.15,0,1.09,.63,1.09)
 mesh(body,rod,hot,0,2,0,1.21,.083,1.21)
 for(let k=0;k<3;k++){
   const hip=group(body);hip.rotation.y=tau*k/3
   mesh(hip,sphere,black,0,2.19,.91,.43,.39,.43)
   mesh(hip,sphere,ice,0,2.19,1.21,.167,.167,.167)
   const leg=group(hip,0,1.82,.62);legs.push(leg)
   strut(leg,shell,[0,0,0],[0,.73,1.49],.22)
   strut(leg,black,[0,.73,1.49],[0,-1.71,2.37],.17)
   strut(leg,ivory,[0,.69,1.53],[0,-.8,2.06],.174)
   mesh(leg,sphere,hot,0,.73,1.49,.21,.21,.21)
   mesh(leg,sphere,black,0,-1.73,2.37,.21,.11,.21)
 }
 return {actor,update(t){
   body.position.y=.10*Math.sin(5*t);body.rotation.y=.7*Math.sin(.74*t)
   legs.forEach((l,k)=>{l.rotation.x=-Math.max(0,Math.sin(5*t+k*tau/3))*.246;l.rotation.y=.31*Math.cos(5*t+k*tau/3)})
 }}
}
export function life(inside,cam,scene){
 const land=group(inside),water=group(inside)
 const units=cities.map(([,a,z],i)=>{
   let {actor,update}=walker(land,i)
   const base=point(a,i===6?7.94145:7.99945,z-.072)
   actor.rotation.z=a;actor.scale.setScalar(.00145)
   return (t,p,active)=>{
     actor.visible=active>.15&&p.distanceTo(base)<1
     if(!actor.visible)return
     actor.position.copy(base).addScaledVector(point(a+Math.PI/2,1,0),.008*Math.cos(t*.44+i))
     actor.position.z+=.003*Math.sin(t*.88)
     actor.scale.setScalar(.00145*active)
     update(t+i)
   }
 })
 // Equipment at the three industrial sites works independently of the player.
 const workers=[2,3,5].map((i,n)=>{
   const [,a,z]=cities[i]
   const unit=group(land),arms=[]
   unit.rotation.z=a
   unit.scale.setScalar(.001)
   mesh(unit,cube,black,0,1.05,0,3.4,1.46,2.2)
   mesh(unit,cube,shell,0,1.84,0,3.6,.27,2.4)
   mesh(unit,cube,hot,0,1.39,1.12,2.1,.12,.1)
   for(let k=0;k<6;k++){
     const side=k%2?1:-1
     const leg=group(unit,1.43*side,1.24,(Math.floor(k/2)-1)*.88)
     arms.push(leg)
     strut(leg,ivory,[0,0,0],[1.5*side,.32,0],.19)
     strut(leg,black,[1.5*side,.32,0],[2*side,-1.23,0],.18)
     mesh(leg,sphere,ice,1.48*side,.32,0,.22,.22,.22)
   }
   const tool=group(unit,0,2,0)
   if(n===0){
     for(let s of [-1,1]){
       strut(tool,shell,[0,0,0],[s*1.85,.45,1.6],.34)
       strut(tool,ivory,[s*1.85,.45,1.6],[s*.78,0,2.6],.28)
     }
     mesh(tool,cube,hot,0,.05,2.4,1.4,.92,1.4)
   }else if(n===1){
     mesh(tool,rod,ivory,0,-1.25,2.7,2.3,.61,2.3)
     mesh(tool,rod,ice,0,-1.58,2.7,2.3,.13,2.3)
   }else{
     strut(tool,shell,[0,0,0],[1.26,2.86,0],.33)
     strut(tool,ivory,[1.26,2.86,0],[3.75,2.1,0],.29)
     mesh(tool,sphere,ice,3.75,2.1,0,.38,.38,.38)
   }
   return (time,p)=>{
     unit.position.copy(point(a-.0017,7.99942,z-.072+.012*Math.sin(time*.24)))
     unit.visible=unit.position.distanceTo(p)<.65
     if(!unit.visible)return
     tool.rotation.y=Math.sin(time*1.28)*.47
     arms.forEach((m,j)=>m.rotation.x=Math.sin(time*4.5+j*1.6)*.49)
   }
 })



 // Orient the tapered fin's tall axis outward and its chord along the body.
 const dorsal=new T.BufferGeometry()
 dorsal.setAttribute('position',new T.Float32BufferAttribute([
  -.00094,.002,.002,0,.010,-.007,-.00094,.002,-.007,
  .00094,.002,.002,.00094,.002,-.007,0,.010,-.007,
  -.00094,.002,.002,.00094,.002,.002,0,.010,-.007,
  -.00094,.002,-.007,0,.010,-.007,.00094,.002,-.007
 ],3));dorsal.computeVertexNormals()
 const wing=new T.MeshStandardMaterial({color:0x414d5a,side:T.DoubleSide})
 const swimmers=[]
 for(let j=0;j<8;j++){
   const root=group(water),fish=group(root)
   const star=j%3===2
   if(star){
     mesh(fish,sphere,ivory,0,0,0,.007,.004,.007)
     for(let k=0;k<6;k++){
       const arm=group(fish);arm.rotation.y=k*tau/6
       strut(arm,shell,[0,0,0],[0,.003,.021],.0034)
       mesh(arm,sphere,hot,0,.003,.019,.001,.001,.001)
     }
   }else{
     mesh(fish,sphere,shell,0,0,0,.004,.004,.016)
     mesh(fish,sphere,black,0,.001,.007,.0038,.0032,.007)
     mesh(fish,dorsal,wing,0,0,0,1,1,1)
     mesh(fish,dorsal,wing,0,-.001,-.012,.68,.93,.96)
     mesh(fish,sphere,ivory,0,.00058,-.008,.003,.0035,.008)
     strut(fish,black,[0,0,-.013],[0,.003,-.020],.0012)
     for(let s of [-1,1]){
       mesh(fish,sphere,ice,.003*s,.002,.01,.00056,.00054,.00056)
       strut(fish,shell,[0,0,.003],[s*.011,.001,-.004],.0018)
     }
   }
   swimmers.push((t,intensity)=>{
     const k=t*.32+j*2.13
     const a=.12+Math.sin(k)*(.004+j*.00051)
     root.position.copy(point(a,8-wave(a,21.84,t,intensity)-.001,22.034+.026*Math.cos(k)+.064*j))
     root.rotation.z=a
     fish.rotation.y=star?k:Math.atan2(.034*Math.cos(k),.025*Math.sin(k))
     fish.rotation.z=Math.sin(t*2+j)*.17
   })
 }
 const flower=group(inside)
 flower.position.copy(point(.36,7.5,35));flower.rotation.z=.36
 strut(flower,shell,[0,0,0],[0,.0033,0],.00015)
 const bud=group(flower,0,.0032,0)
 const petal=new T.MeshStandardMaterial({color:0xf69135,emissive:0xcd3915,emissiveIntensity:.87})
 for(let k=0;k<12;k++){
   const p=group(bud);p.rotation.y=k*tau/12
   mesh(p,sphere,k%2?petal:ivory,0,.00028,.00089,.00032,.000135,.00122).rotation.x=k%2?-.42:-.06
 }
 mesh(bud,sphere,hot,0,.00034,0,.00055,.00055,.00055)
 const beacon=new T.PointLight(0xff8533,.00012,.055);bud.add(beacon)
 // Traveling machines on the southern plain and three aerial inspection drones per settlement.
 const drones=[]
 for(const [,a,z] of cities){
   const r=z>20?7.942:8
   for(let j=0;j<3;j++){
     const drone=group(land)
     mesh(drone,sphere,black,0,0,0,.0028,.0011,.0028)
     mesh(drone,rod,ice,0,0,0,.0031,.00017,.0031)
     for(let k=0;k<3;k++){
       const l=group(drone);l.rotation.y=tau*k/3
       mesh(l,cube,shell,0,0,.0036,.001,.00036,.0042)
       mesh(l,sphere,hot,0,0,.0056,.00044,.00047,.00044)
     }
     drones.push((t,p)=>{
       const phase=t*.22+tau*j/3
       drone.position.copy(point(a+.003*Math.sin(phase),r-.024-.007*Math.sin(phase*2),z-.136+.061*Math.cos(phase)))
       drone.visible=drone.position.distanceTo(p)<1
       drone.rotation.set(0,t*.5,a,'ZXY')
     })
   }
 }
 const craft=group(cam);scene.add(cam)
 const boat=group(craft),bike=group(craft)
 for(let s of [-1,1]){
   mesh(boat,cube,black,s*.0022,-.0024,-.001,.00045,.0015,.007)
   mesh(boat,cube,hot,s*.0022,-.00163,-.001,.00009,.00007,.007)
   strut(boat,shell,[s*.0022,-.00154,-.00443],[0,-.00175,-.005],.00024)
   strut(bike,shell,[s*.0004,-.00069,-.0013],[s*.0019,-.00034,-.0012],.000053)
   strut(bike,black,[s*.0017,-.00042,-.0012],[s*.0016,.0014,-.0012],.000028)
   mesh(bike,cube,ice,s*.0005,-.00064,-.0013,.00018,.000037,.000085)
 }
 mesh(boat,cube,shell,0,-.00286,0,.0046,.00043,.009)
 for(let k=0;k<14;k++){
   mesh(boat,cube,k%2?black:shell,0,-.00259,-k*.00032,.0042,.0001,.000309)
 }
 mesh(boat,cube,black,0,-.00246,-.00387,.0028,.0012,.00059)
 for(let k=0;k<15;k++)mesh(boat,cube,k>11?hot:ice,(k-7)*.00011,-.00199,-.003562,.00008,.000032,.000014)
 for(let s of [-1,1]){
    strut(boat,ivory,[s*.00192,-.00268,-.0038],[s*.00192,-.00170,-.0038],.00009)
    strut(boat,black,[s*.00165,-.00268,-.0038],[s*.00165,-.00170,-.0038],.000085)
    mesh(boat,cube,hot,s*.00109,-.0021,-.003562,.000056,.00032,.000012)
 }
 mesh(bike,cube,black,0,-.0009,-.0013,.00096,.0006,.00032)
 for(let i=-4;i<5;i++)mesh(bike,cube,i<2?ice:hot,i*.000075,-.000658,-.00113,.000043,.000013,.000004)
 const ambient=new T.AmbientLight(0xc4d5ed,.57);scene.add(ambient)
 return (t,p,active,mode,climate,dawn)=>{
   land.visible=active>.10;water.visible=active>.12&&climate.y<.45
   flower.visible=flower.position.distanceTo(p)<1
   bud.rotation.y=t*.32;bud.rotation.z=.12*Math.cos(t)
   boat.visible=mode==='boat';bike.visible=mode==='bike'
   ambient.intensity=.03+dawn*.54
   if(land.visible){
     units.forEach(f=>f(t,p,active));workers.forEach(f=>f(t,p));drones.forEach(f=>f(t,p))
     swimmers.forEach(f=>f(t,climate.x))
   }
 }
}
