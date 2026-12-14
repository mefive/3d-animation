import * as T from 'three'
import {point,tau} from './atlas.js'
import {ease} from './flight.js'
const V=T.Vector3
// Continuous variables at the eight stops on the clock.
// light, storm, ice, drive, active machines
const stages=[
 [0,0,1,0,0],[.22,.15,.59,0,0],[.54,1,.04,0,0],
 [.84,.04,0,0,.12],[1,0,0,0,.54],[1,0,0,0,1],
 [.85,.46,0,1,.7],[.035,0,.66,0,0]
]
export function climateAt(phase){
 const i=Math.floor(phase),j=Math.min(i+1,7)
 return stages[i].map((n,k)=>T.MathUtils.lerp(n,stages[j][k],ease(0,1,phase-i)))
}
export function atmosphere(inside,U,lamp){
 const rain=new T.BufferGeometry(),drops=[]
 for(let i=0;i<1700;i++){
   let p=new V(Math.random()-.5,Math.random()-.5,Math.random()-.5)
   drops.push(...p.toArray(),...p.toArray())
 }
 rain.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 const rainfall=new T.LineSegments(rain,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
  vertexShader:`
    uniform float clockTime;
    void main(){
      vec3 p=fract(position+vec3(.072,-.48,.056)*clockTime)-.5;
      p+=float(gl_VertexID%2)*vec3(.0017,-.011,.001);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p*.12,1.);
    }`,fragmentShader:`
    uniform vec4 climate;
    void main(){gl_FragColor=vec4(.62,.83,.97,.43*climate.x);}
  `}))
 rainfall.frustumCulled=false;inside.add(rainfall)
 const lines=new T.BufferGeometry()
 const mat=new T.LineBasicMaterial({color:0xb6eeff,transparent:true,blending:T.AdditiveBlending})
 const bolts=new T.LineSegments(lines,mat);bolts.frustumCulled=false;inside.add(bolts)
 const coordinates=new Float32Array(3*2*40*10)
 lines.setAttribute('position',new T.BufferAttribute(coordinates,3))
 function regenerate(){
   let cursor=0
   for(let k=0;k<10;k++){
     const a=tau*(k%6)/6
     const p=k<6?new V(0,0,-42.75):point(a,5.5,14+k)
     let q=k<6?new V(1.42*Math.cos(a),1.42*Math.sin(a),-45.35):point(a+.2,8,14+k)
     let prev=p
     for(let i=1;i<=40;i++){
       const next=p.clone().lerp(q,i/40)
       if(i<40)next.add(new V().randomDirection().multiplyScalar(.12*Math.random()))
       prev.toArray(coordinates,cursor);next.toArray(coordinates,cursor+3);cursor+=6
       prev=next
     }
   }
   lines.attributes.position.needsUpdate=true
 }
 let last=-1
 return function update(time,phase,p,enclosed){
   const [dawn,storm,ice,drive,active]=climateAt(phase)
   const charge=Math.max(storm,drive)
   const beat=time%5.83
   const flash=(Math.exp(-beat*6)+.44*Math.exp(-Math.abs(beat-.39)*17))*charge*.66
   
   const lightning=(charge>.55&&flash>.019)||(active>.8&&beat<.72&&p.z< -35)
   if(lightning&&last!==Math.floor(time*9)){regenerate();last=Math.floor(time*9)}
   bolts.visible=lightning;mat.opacity=lightning?Math.max(.58,flash*1.5):0
   const radius=Math.hypot(p.x,p.y)
   rainfall.visible=!enclosed&&storm>.28&&radius>5.6
   rainfall.position.copy(p);rainfall.rotation.z=Math.atan2(p.x,-p.y)
   U.climate.value.set(storm,ice,flash,drive);lamp.intensity=dawn*1.84+flash
   return {dawn,storm,ice,drive,active,flash}
 }
}
