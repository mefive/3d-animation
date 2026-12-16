import assert from 'node:assert/strict'
import {Navigation,GROUND} from '../src/navigation.js'
import {Euler,Quaternion} from 'three'
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
for(const h of [GROUND,4,14,60,120,280,6000,12500]){
 const nav=new Navigation()
 nav.set({x:4,h,z:90,yaw:0,pitch:0})
 nav.multiple=1
 const s=43*.019/840
 nav.drag(54,-32,43,840)
 const expected=new Quaternion().setFromEuler(new Euler(-32*s,54*s,0,'YXZ'))
 close(new Quaternion().setFromEuler(new Euler(-nav.pitch,nav.yaw,0,'YXZ')).dot(expected),1)
 assert.deepEqual(nav.eye.toArray(),[4,h,90])
 nav.drag(-54,32,43,840)
 const keys=new Set(['w'])
 nav.fly(1/60,keys)
 assert(nav.velocity.length()>0&&nav.velocity.length()<2)
 for(let i=0;i<90;i++)nav.fly(1/60,keys)
 assert(nav.velocity.length()>17)
 close(nav.eye.y,h)
 for(let i=0;i<180;i++)nav.fly(1/60,new Set())
 assert.equal(nav.velocity.length(),0)
}
for(const fps of [24,60,120])for(const pitch of [.26,.615,1.07,1.52]){
 const nav=new Navigation()
 const start={x:0,z:0,h:12500,yaw:0,pitch}
 nav.set(start)
 const amount=Math.log((start.h-GROUND+4)/4)
 nav.zoom(-amount)
 for(let i=0;i<fps*4&&nav.pending;i++){
  const h=nav.eye.y
  nav.advance(1/fps)
  assert(nav.eye.y<=h&&nav.eye.y>=GROUND)
 }
 close(nav.eye.y,GROUND);close(nav.pitch,-.04)
 nav.zoom(amount)
 for(let i=0;i<fps*4&&nav.pending;i++)nav.advance(1/fps)
 close(nav.eye.y,start.h);close(nav.pitch,pitch);close(nav.eye.z,start.z)
}
console.log('原地转向、惯性、滚轮往返检查通过')

function distance(multiple,keys){
 const n=new Navigation()
 n.set({x:0,h:25,z:0,yaw:0,pitch:0})
 n.multiple=multiple
 for(let i=0;i<60;i++)n.fly(1/60,new Set(keys))
 return Math.hypot(n.eye.x,n.eye.y-25,n.eye.z)
}
for(const keys of [['w'],['a','s'],['e'],['w','shift']]){
 const standard=distance(1,keys)
 assert(standard>0)
 for(const multiple of [.25,1,2,3.5,4,8,16])close(distance(multiple,keys),standard*multiple)
}
console.log('预设和自定义档位的实际移动距离与设定倍速一致')
