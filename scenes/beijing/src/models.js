import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {finish} from './finish.js'

// Blender exports metres, Y-up. All library objects have their pivot at the asset origin.
const library=new Map(), staticGroups=new Map(), levels=[]
const scratch=new T.Object3D(),tint=new T.Color()
const facade=finish(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
export async function loadKit(...packs){
 const loader=new GLTFLoader()
 for(const bytes of packs){
  const payload=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const gltf=await loader.parseAsync(await new Response(payload).arrayBuffer(),'')
  gltf.scene.traverse(o=>{
   if(!o.isMesh)return
   if(!o.geometry.attributes.color)throw Error('模型缺少颜色数据 '+o.name)
   o.geometry.computeBoundingBox()
   library.set(o.name,o.geometry)
  })
 }
 for(const [key,expected] of [['Arrow',35.37],['Bridge',7.16],['Platform',15.86]]){
  if(Math.abs(library.get(key).boundingBox.max.y-expected)>.18)throw Error('模型高度不符 '+key)
 }
}
export function pool(name,capacity){
 const geo=library.get(name)
 if(!geo)throw Error('未找到模型 '+name)
 const obj=new T.InstancedMesh(geo,facade,capacity)
 obj.name=name;obj.receiveShadow=true;obj.castShadow=true
 return obj
}
function transform(row){
 const [x,y,z,a,sx,sy,sz]=row
 scratch.position.set(x,y,z);scratch.scale.set(sx,sy,sz);scratch.rotation.y=a
 scratch.updateMatrix()
 return scratch.matrix
}
export function asset(name,x,y,z,a=0,sx=1,sy=1,sz=1,shade=1){
 if(!staticGroups.has(name))staticGroups.set(name,[])
 staticGroups.get(name).push([x,y,z,a,sx,sy,sz,shade])
}
function batch(scene,name,rows){
 const inst=pool(name,rows.length)
 rows.forEach((row,i)=>{
  inst.setMatrixAt(i,transform(row))
  inst.setColorAt(i,tint.setScalar(row[7]))
 })
 inst.computeBoundingSphere()
 scene.add(inst)
 return inst
}
export function placeModels(scene){
 const blocks=new Map()
 for(const [name,rows] of staticGroups){
  if(name.startsWith('Yard')){
   for(let r of rows){
    const k=Math.floor(r[0]/285)+','+Math.floor(r[2]/285)
    if(!blocks.has(k))blocks.set(k,[])
    blocks.get(k).push([...r,Number(name.slice(-1))])
   }
  }else if(name.startsWith('Wall')){
   const runs=new Map()
   for(let r of rows){
    const k=Math.floor(r[0]/420)+','+Math.floor(r[2]/420)
    if(!runs.has(k))runs.set(k,[])
    runs.get(k).push(r)
   }
   for(const group of runs.values()){
    const inst=batch(scene,name,group)
    levels.push({inst,limit:1450})
   }
  }else if(name.startsWith('Shop')){
   const inst=batch(scene,name,rows)
   levels.push({inst,limit:1050,far:batch(scene,'StoreFar',rows)})
  }else if(name==='EastHall'||name==='OldHall'){
   for(const r of rows){
    // Keep the old, light five-bay hall for city-wide views.
    const proxy=r.slice()
    proxy[4]*=35.5/34
    proxy[6]*=19.6/20
    levels.push({inst:batch(scene,name,[r]),limit:1200,far:batch(scene,'Hall5',[proxy])})
   }
  }else if(['Timber','Hall5','Hall3','BarbicanNorth','SideTower','Lookout','OuterLookout','SmallGate'].includes(name)){
   for(let r of rows)batch(scene,name,[r])
  }else batch(scene,name,rows)
 }
 staticGroups.clear()
 // Every courtyard gets an inexpensive coherent footprint. Only nearby cells use the full geometry.
 const cells=[]
 for(let rows of blocks.values()){
  const far=batch(scene,'YardFar',rows)
  const mid=[]
  for(let i=0;i<3;i++){
   const matching=rows.filter(r=>r[8]===i)
   if(!matching.length)continue
   mid.push({inst:batch(scene,'YardMid'+i,matching),rows:matching,index:i})
  }
  cells.push({far,mid})
 }
 const close=[0,1,2].map(i=>{
  const mesh=pool('Yard'+i,256)
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(mesh);return mesh
 })
 const pos=new T.Vector3(),prev=new T.Vector3(1e7,0,0)
 let on=null
 return function update(cam,infill){
  const p=cam.position
  if(prev.distanceToSquared(p)<9&&infill===on)return false
  prev.copy(p);on=infill
  const mobile=innerWidth<=760,radius=mobile?85:145,limit=mobile?430:770
  for(let {inst,far,limit} of levels){
   const b=inst.boundingSphere
   inst.visible=p.distanceTo(b.center)<limit+b.radius
   if(far)far.visible=!inst.visible
  }
  for(const m of close)m.count=0
  for(const {far,mid} of cells){
   const b=far.boundingSphere,dist=p.distanceTo(b.center)-b.radius
   far.visible=infill&&dist>=limit
   for(const group of mid){
    const {inst,rows,index}=group
    inst.visible=infill&&dist<limit
    if(!inst.visible)continue
    const near=close[index]
    let n=0
    for(let row of rows){
     if(dist<radius&&near.count<256&&pos.fromArray(row).distanceToSquared(p)<radius*radius){
      near.setMatrixAt(near.count,transform(row))
      near.setColorAt(near.count++,tint.setScalar(row[7]))
     }else{
      inst.setMatrixAt(n,transform(row))
      inst.setColorAt(n++,tint.setScalar(row[7]))
     }
    }
    inst.count=n;inst.instanceMatrix.needsUpdate=true;inst.instanceColor.needsUpdate=true
   }
  }
  for(let m of close){
   m.visible=m.count>0
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
  return true
 }
}
export function modelInfo(){
 return Object.fromEntries([...library].map(([k,g])=>[k,g.index.count/3]))
}
