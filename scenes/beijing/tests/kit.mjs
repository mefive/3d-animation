import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {metrics} from '../src/fort.js'
import {gates} from '../src/atlas.js'
const data=new Map()
for(const name of ['beijing','district','walls']){
 const buffer=await readFile(new URL('../assets/'+name+'.glb',import.meta.url))
 assert.equal(buffer.toString('ascii',0,4),'glTF')
 assert.equal(buffer.readUInt32LE(4),2)
 assert.equal(buffer.readUInt32LE(8),buffer.length)
 const meta=JSON.parse(buffer.toString('utf8',20,20+buffer.readUInt32LE(12)))
 for(const mesh of meta.meshes){
  assert.equal(mesh.primitives.length,1)
  const {POSITION,COLOR_0,NORMAL}=mesh.primitives[0].attributes
  const accessor=meta.accessors[POSITION]
  assert(accessor.min.every(Number.isFinite)&&accessor.max.every(Number.isFinite))
  assert.equal(accessor.count,meta.accessors[COLOR_0].count)
  assert.equal(accessor.count,meta.accessors[NORMAL].count)
  assert(!data.has(mesh.name))
  if(mesh.name==='Bridge'){
   const view=meta.bufferViews[accessor.bufferView]
   const stride=view.byteStride||12
   const base=28+buffer.readUInt32LE(12)+(view.byteOffset||0)+(accessor.byteOffset||0)
   const ends=new Set()
   for(let j=0;j<accessor.count;j++){
    const off=base+stride*j
    if(Math.abs(buffer.readFloatLE(off+4)-.33)<.001&&Math.abs(buffer.readFloatLE(off+8))===19)ends.add(buffer.readFloatLE(off))
   }
   assert(ends.has(16)&&ends.has(-16),'应以桥面而非灯具的外缘核对宽度')
  }
  data.set(mesh.name,accessor)
 }
}
assert.equal(gates.length,metrics.length)
assert.equal(data.size,62)
const close=(a,b,tol=.05)=>assert(Math.abs(a-b)<tol,a+' ≠ '+b)
close(data.get('Corner').max[1],29,.25)
for(const name of ['EastHall','OldHall'])close(data.get(name).max[1],22,.45)
assert(data.get('EastHall').count<data.get('OldHall').count)
close(data.get('Arrow').max[1],35.37)
close(data.get('Timber').max[1]+14.7,43.65,.36)

assert(data.get('Inscription').count>1000)
assert(data.get('YardFar').count<data.get('YardMid0').count)
assert(data.get('YardMid0').count<data.get('Yard0').count)
const plan=JSON.parse(await readFile(new URL('../assets/plan.json',import.meta.url)))
const {shops,tracks}=plan
assert.equal(shops.filter(e=>e[0]===2).length,1)
for(const [i,x,z] of shops){
 if(Math.abs(z-303.6)<7)assert(Math.abs(x)>19)
 if(Math.abs(z-488)<13)throw Error('商铺占用大栅栏街口')
}
let prev=-1
for(const [x,z,d] of tracks){
 assert(d>prev);prev=d
 if(Math.abs(z-158.4)<18)assert(x>48,'碰到箭楼或阶梯')
 if(Math.abs(z)<17)assert(x>50,'碰到正阳门城台')
}
console.log('模型、顶点颜色、屋顶高度、街口和电车线检查通过',data.size)
