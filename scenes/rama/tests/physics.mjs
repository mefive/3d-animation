import assert from 'node:assert/strict'
import * as T from 'three'
import {gravity,acceleration,simulate,movement} from '../src/motion.js'
import {cities,point,polar,island} from '../src/atlas.js'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
registerHooks({load(url,context,next){
 if(!url.endsWith('.glsl'))return next(url,context)
 return {format:'module',source:'export default '+JSON.stringify(readFileSync(new URL(url),'utf8')),shortCircuit:true}
}})
const {world}=await import('../src/world.js')
const ship=world(new T.Scene())
const walk=simulate(ship.barriers)
const keys=new Set(),dt=1/60,heading=new T.Quaternion()
// Partial deflection must survive both flight and ground-control calculations.
assert.equal(movement(keys,{x:.3,y:0,z:-.4}).length(),.5)
assert.ok(Math.abs(movement(new Set(['w','d'])).length()-1)<1e-8)
assert.equal(movement(new Set(['a','q']),{x:1,y:1,z:0}).length(),0)
for(const mode of ['fly','walk','boat','bike']){
 function speed(z){
   const sim=simulate([])
   sim.set(mode,mode==='boat'?point(.12,8,21.9):point(0,0,7))
   sim.update(dt,keys,heading,0,new T.Vector4(),{x:0,y:0,z})
   return Math.abs(sim.state.v.z)
 }
 assert.ok(speed(-1)>0&&Math.abs(speed(-.4)/speed(-1)-.4)<1e-6,mode)
}
function seconds(n){
 for(let i=0;i<n*60;i++)walk.update(dt,keys,heading,i*dt,new T.Vector4())
}
assert.ok(Math.abs(gravity(8,240)-5.483)<.002)
assert.equal(gravity(0,240),0)
assert.ok(acceleration(point(0,0,0),new T.Vector3(0,.1,0),240).x>0)
assert.ok(gravity(8,240)===4*gravity(8,480))
walk.set('walk',point(0,8,7))
walk.jump();seconds(1)
assert.ok(polar(walk.state.pos)[1]<7.996)
assert.ok(walk.state.pos.x>0)
seconds(1.4);assert.ok(walk.state.grounded)
walk.set('fly',point(0,.4,2.55));walk.descend()
keys.add('w');keys.add('shift');seconds(10)
assert.ok(walk.state.landed);assert.ok(walk.state.grounded)
console.log('stairs',polar(walk.state.pos))
keys.delete('shift')
for(const [name,a,z] of cities){
 walk.set('walk',point(a,8,z-.093))
 heading.setFromAxisAngle(new T.Vector3(0,0,1),a)
 seconds(16)
 const [angle,r,depth]=polar(walk.state.pos)
 assert.ok(Math.abs(angle-a)<.0001)
 assert.ok(depth>=z-.021&&depth<z,name+' '+depth+' '+z)
 console.log(name,(1000*(z-depth)).toFixed(2)+' m')
}
walk.set('boat',point(.12,8,21.9));seconds(13)
const [a,r,z]=polar(walk.state.pos)
assert.ok(!island(a,z)&&z>23.11&&z<23.14)
console.log('island',z)
console.log('PASS')
