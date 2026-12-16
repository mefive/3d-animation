import {roads,rails,gates,gaps,X,Z,inner,outer,line} from '../src/atlas.js'
import {cuts} from '../src/fort.js'
import {segments} from '../src/shapes.js'
import assert from 'node:assert/strict'
const walls=[line(inner),line(outer)]
function intersect([x,z],[X,Z],[u,v],[U,V]){
 let a=X-x,b=Z-z,c=U-u,d=V-v,det=a*d-c*b
 if(!det)return
 let t=((u-x)*d-(v-z)*c)/det,r=((u-x)*b-(v-z)*a)/det
 if(t>=0&&r>=0&&t<=1&&r<=1)return [x+t*a,z+t*b]
}
let hits=[]
for(let [name,w,...road] of [...roads,...rails.map(t=>['铁路',4,...t])]){
 segments(line(road),(a,b)=>walls.forEach(row=>segments(row,(c,d)=>{
  let p=intersect(a,b,c,d)
  if(p&&!cuts.some(([x,z,w])=>Math.hypot(p[0]-x,p[1]-z)<=w+1))hits.push([name,Math.round(p[0]/8.38+663),Math.round(p[1]/6.6+951)])
 })))
}
console.log('穿越城墙且不在城门或豁口内的线段',hits)
for(let [name,u,v] of [...gates,...gaps]){
 let x=X(u),z=Z(v),r=1e9
 walls.forEach(row=>segments(row,([a,b],[c,d],l)=>{
  let p=Math.min(1,Math.max(0,((x-a)*(c-a)+(z-b)*(d-b))/l**2))
  r=Math.min(r,Math.hypot(x-a-p*(c-a),z-b-p*(d-b)))
 }))
 assert(r<5,name+" 未对准城墙")
}
assert.equal(gates.length,16)
assert.deepEqual(hits,[])
assert.equal(gaps.length,11)
assert.equal(gates.filter(g=>g[4]).length,14)
assert.equal(new Set(gates.map(g=>g[0])).size,16)
