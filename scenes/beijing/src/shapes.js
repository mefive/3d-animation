import {finish} from './finish.js'
import * as T from 'three'
export const PI=Math.PI
let seed=195107
export function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export function pick(a){return a[Math.floor(rand()*a.length)]}
export const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
export const local=(x,z,a,dx,dz)=>[x+dx*Math.cos(a)+dz*Math.sin(a),z-dx*Math.sin(a)+dz*Math.cos(a)]
export const angle=([x,z],[u,v])=>Math.atan2(z-v,u-x)
export function segments(path,fn){
 for(let i=1;i<path.length;i++)fn(path[i-1],path[i],dist(path[i-1],path[i]),angle(path[i-1],path[i]),i)
}
function shape(make){
 let pts=[]
 const tri=(a,b,c)=>pts.push(...a,...b,...c)
 const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)}
 make(quad,tri)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.computeVertexNormals()
 return geo
}
// Units centered in X/Z. Local +Z is the facade. The eaves lift at the corners.
function roof(top=0.46,flare=.24){
 return shape((quad,tri)=>{
  let prev
  for(const p of [0,.17,.43,.7,1]){
   let row=[]
   for(const [x,z] of [[-.5,-.5],[-.38,-.5],[0,-.5],[.38,-.5],[.5,-.5],[.5,-.34],[.5,0],[.5,.34],[.5,.5],[.38,.5],[0,.5],[-.38,.5],[-.5,.5],[-.5,.34],[-.5,0],[-.5,-.34]]){
    let lift=flare*Math.pow(Math.abs(x*z)*4,5)*Math.pow(1-p,3)
    row.push([x*(1-p+p*top),p*(.54+.46*p)+lift,z*(1-p)])
   }
   for(let i=0;i<row.length;i++){
    const j=(i+1)%row.length
    if(prev)quad(prev[j],prev[i],row[i],row[j])
    else{
     const below=([x,h,z])=>[x*.99,h-.083,z*.99]
     quad(row[i],row[j],below(row[j]),below(row[i]))
     tri([0,-.1,0],below(row[i]),below(row[j]))
    }
   }
   prev=row
  }
 })
}
const house=shape((q,t)=>{
 let a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0]
 q(a,b,f,e);q(f,c,d,e);t(a,e,d);t(b,c,f)
})
function arch(){
 // The curved soffit and spandrels above a round-headed opening
 const s=new T.Shape();s.moveTo(-.5,0)
 for(let i=0;i<=18;i++){let a=PI*i/18;s.lineTo(-Math.cos(a)*.5,Math.sin(a)*.5)}
 s.lineTo(.5,.68);s.lineTo(-.5,.68);s.closePath()
 return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
}
function crest(cap){
 const s=new T.Shape()
 s.moveTo(-.5,0)
 const h=x=>1-Math.sin(Math.abs(x)*PI)*.93
 for(let i=-14;i<=14;i++)s.lineTo(i/28,h(i/28))
 if(cap)for(let i=14;i>=-14;i--)s.lineTo(i/28,h(i/28)-.107)
 else s.lineTo(.5,0)
 s.closePath()
 return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
}
const ramp=shape((q,t)=>{
 const a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,.5],f=[-.5,1,-.5]
 q(e,b,c,f);q(a,e,f,d);t(a,b,e);t(c,d,f)
})
const boxGeo=new T.BoxGeometry()
const treeGeo=new T.DodecahedronGeometry(.56,0)
const round=new T.CylinderGeometry(.5,.5,1,24)
const conic=new T.CylinderGeometry(.08,.5,1,28)
const dot=new T.PlaneGeometry().rotateX(-PI/2)
const r=roof(),p=roof(0,.32)
const geo={ramp,crest:crest(false),crestCap:crest(true),shopRoof:house,box:boxGeo,roof:r,pavilion:p,cone:conic,round,arch:arch(),house,tree:treeGeo,dot,
 filler:boxGeo,detail:boxGeo,tooth:boxGeo,trunk:boxGeo,home:boxGeo,field:dot}
const batches=new Map(),tmp=new T.Object3D(),rgb=new T.Color()
const m=finish(new T.MeshLambertMaterial({side:T.DoubleSide}))
const landM=new T.MeshLambertMaterial({side:T.DoubleSide})
export const ink={red:0x9c3e29,pillar:0x96281a,wall:0x777570,stone:0xc6b89c,white:0xe4d6b8,gold:0xd38a24,green:0x346655,grey:0x474b4d,blue:0x215179}
export function mesh(type,x,y,z,w,h,d,c,a=0){
 if(!batches.has(type))batches.set(type,[])
 batches.get(type).push(x,y,z,w,h,d,c,a)
}
export function box(x,b,z,w,h,d,c,a=0,type='box'){
 mesh(type,x,b+h/2,z,w,h,d,c,a)
}
export function bar(pt,pt2,b,h,d,c,extend=0,type='box'){
 box((pt[0]+pt2[0])/2,b,(pt[1]+pt2[1])/2,dist(pt,pt2)+extend,h,d,c,angle(pt,pt2),type)
}
export function ring(x,z,b,diam,h,col,type='round'){mesh(type,x,b+h/2,z,diam,h,diam,col)}
export function poly(scene,points,y,c){
 let v=points.map(([x,z])=>new T.Vector2(x,z)),idx=T.ShapeUtils.triangulateShape(v,[]).flat().reverse()
 let g=new T.BufferGeometry().setFromPoints(points.map(([x,z])=>new T.Vector3(x,y,z)))
 g.setIndex(idx);g.computeVertexNormals()
 let mat=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})
 let o=new T.Mesh(g,mat);o.receiveShadow=true;scene.add(o)
}
export function flush(scene){
 const lod=[]
 for(const [name,list] of batches){
  const groups=new Map(),small=['tooth','detail','trunk'].includes(name)
  let cells=small||['house','tree','home'].includes(name)
  for(let k=0;k<list.length;k+=8){
   let key=cells?Math.floor(list[k]/1250)+'_'+Math.floor(list[k+2]/1250):'all'
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(k)
  }
  for(let group of groups.values()){
   let batch=new T.InstancedMesh(geo[name],name==='field'||name==='dot'?landM:m,group.length)
   batch.name=name
   group.forEach((k,i)=>{
    tmp.position.fromArray(list,k);tmp.rotation.y=list[k+7];tmp.scale.fromArray(list,k+3);tmp.updateMatrix()
    batch.setMatrixAt(i,tmp.matrix);batch.setColorAt(i,rgb.set(list[k+6]))
   })
   batch.castShadow=!['field','dot','trunk','tooth','detail'].includes(name)
   batch.receiveShadow=true;batch.computeBoundingSphere();scene.add(batch)
   if(small)lod.push(batch)
  }
 }
 batches.clear()
 return (cam,infill)=>{for(let b of lod)b.visible=(b.name!=='trunk'||infill)&&cam.position.distanceTo(b.boundingSphere.center)<b.boundingSphere.radius+(b.name==='tooth'?1100:1650)}
}
export function hall(x,z,b,w,d,h,col=ink.gold,a=0,tiers=1,post=ink.pillar){
 let pt=(u,v)=>local(x,z,a,u,v)
 function add(u,y,v,ww,hh,dd,color,det=false){
  let [xx,zz]=pt(u,v);box(xx,b+y,zz,ww,hh,dd,color,a,det?'detail':'box')
 }
 let plinth=Math.min(h*.12,1.25)
 add(0,0,0,w*.97,plinth,d*.99,ink.stone)
 add(0,plinth,0,w*.76,h*.61-plinth,d*.68,post)
 for(let i=0;i<tiers;i++){
  let s=1-i*.115,y=(tiers===1?.58:.435+i*.245)*h
  if(i)add(0,y-h*.175,0,w*s*.85,h*.175,d*s*.82,post)
  add(0,y-.09*h,0,w*s*.91,h*.10,d*s*.9,0x285347)
  add(0,y-.026*h,0,w*s*.99,h*.028,d*s*.99,0x513524)
  let end=i===tiers-1
  mesh('roof',x,b+y,z,w*s,end?h-y:h*.27,d*s,col,a)
  if(end)add(0,h,0,w*s*.51,.032*h,d*.046,col)
 }
 const count=Math.max(3,Math.round(w/4)|1),space=w*.8/count
 for(let i=0;i<=count;i++){
  for(const sign of [-1,1]){
   add((i-count/2)*space,plinth,d*.39*sign,space*.125,h*(tiers===1?.436:.315),space*.125,post,true)
   if(i<count)add((i+.5-count/2)*space,plinth+.042*h,d*.344*sign,space*.73,h*(tiers===1?.315:.241),.12,0x432e23,true)
  }
 }
}
export function tree(x,z,h=9){
 const col=pick([0x416044,0x627540,0x344f39,0x7c8447,0x506941,0x546943,0x415f45])
 let w=h*(.46+rand()*.45)
 mesh('tree',x,h*.68,z,w,h*.76,w*.88,col,rand()*6)
 box(x,0,z,.39,h*.55,.4,0x544434,0,'trunk')
}
