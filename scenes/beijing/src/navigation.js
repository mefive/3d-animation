import {Euler,MathUtils,Quaternion,Vector3} from 'three'
import {movement} from '../../rama/src/motion.js'
const {clamp,smootherstep}=MathUtils
export const GROUND=2.14
const ceiling=39000
const pitchLimit=1.55
const scale=h=>Math.log((h-GROUND+4)/4)
const height=u=>GROUND+4*Math.expm1(u)
const approach=h=>smootherstep(h,GROUND,86)
const transition=h=>smootherstep(scale(h),0,scale(95))

// 唯一的手动相机状态。pitch 为向下的角度，yaw 从正北向东转时为负。
// 所有预设、巡游接管和自由移动都使用同一位置与方向。
export class Navigation {
 eye=new Vector3()
 velocity=new Vector3()
 rotation=new Quaternion()
 angles=new Euler(0,0,0,'YXZ')
 multiple=4
 get moveSpeed(){return 18*this.multiple}
 yaw=0
 pitch=0
 zoomPath=null
 pending=0

 pose(){
  return {x:this.eye.x,h:this.eye.y,z:this.eye.z,yaw:this.yaw,pitch:this.pitch}
 }
 set({x,h,z,yaw,pitch}){
  this.stop()
  this.eye.set(x,h,z)
  this.yaw=yaw
  this.pitch=pitch
 }
 cancel(){
  this.zoomPath=null
  this.pending=0
 }
 stop(){
  this.cancel()
  this.velocity.set(0,0,0)
 }
 // 保留第二版右键平移的尺度和阴影范围。转向不再使用地面支点。
 viewScale(){
  const {y}=this.eye
  const r=y/Math.max(.14,Math.sin(this.pitch))
  return r*smootherstep(y,GROUND,52)*smootherstep(r,5,72)*smootherstep(this.pitch,.025,.36)
 }
 drag(dx,dy,fov,screenHeight){
  this.cancel()
  const scale=fov*.019/screenHeight
  this.yaw+=dx*scale
  // 北京版的 pitch 以向下为正，绘制时取负，和罗摩版的相机转向一致。
  this.pitch=clamp(this.pitch-dy*scale,-pitchLimit,pitchLimit)
 }
 move(right,back,keepZoom=false){
  if(!keepZoom)this.cancel()
  this.eye.x+=Math.cos(this.yaw)*right+Math.sin(this.yaw)*back
  this.eye.z+=-Math.sin(this.yaw)*right+Math.cos(this.yaw)*back
 }
 // 滚轮沿用第二版的接近和拉远轨迹，键盘升降保持视线方向。
 path(){
  if(!this.zoomPath){
   const mix=transition(this.eye.y)
   const slope=1/Math.tan(Math.max(.16,this.pitch))
   const fromGround=clamp((.86-this.pitch)/Math.max(1-mix,.1),0,1.55)
   const fromAbove=clamp((this.pitch+.04)/Math.max(mix,.1),0,1.65)
   const tilt=fromGround+(fromAbove-fromGround)*smootherstep(mix,.22,.72)
   this.zoomPath={slope:1.05+(slope-1.05)*mix,tilt}
  }
  return this.zoomPath
 }
 setHeight(h){
  const change=transition(h)-transition(this.eye.y)
  this.pitch=clamp(this.pitch+this.path().tilt*change,-pitchLimit,pitchLimit)
  this.eye.y=h
 }
 zoom(delta){
  const h=this.eye.y
  this.pending=clamp(this.pending+delta,-scale(h),scale(ceiling)-scale(h))
  // 已落地后继续前滚，沿水平视线步行。
  if(delta<0&&h===GROUND&&!this.pending)this.move(0,delta*4)
 }
 advance(dt){
  if(!this.pending)return false
  const old=this.eye.y
  const change=Math.abs(this.pending)<.0005?this.pending:
    clamp(this.pending*(1-Math.exp(-16*dt)),-dt*4.8,dt*4.8)
  this.pending-=change
  const u=scale(old)+change
  const h=u<1e-7?GROUND:Math.min(ceiling,height(u))
  const {slope}=this.path()
  // 高空沿视线接近，低空减缓水平位移，给正面的建筑留出观察距离。
  const back=slope*((h-old)-Math.min(33,23/Math.max(.1,slope))*(approach(h)-approach(old)))
  this.eye.x+=Math.sin(this.yaw)*back
  this.eye.z+=Math.cos(this.yaw)*back
  this.setHeight(h)
  return true
 }
 fly(dt,keys,axes){
  const target=movement(keys,axes)
  if(!target.lengthSq()&&!this.velocity.lengthSq())return false
  const up=target.y
  target.y=0
  target.applyQuaternion(this.rotation.setFromEuler(this.angles.set(-this.pitch,this.yaw,0)))
  target.y+=up
  target.clampLength(0,1).multiplyScalar(this.moveSpeed*(keys.has('shift')?3.1/.88:1))
  const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps
  for(let i=0;i<steps;i++){
   this.velocity.lerp(target,1-Math.exp(-4.6*h))
   this.eye.addScaledVector(this.velocity,h)
   if(this.eye.y<GROUND||this.eye.y>ceiling){
    this.eye.y=clamp(this.eye.y,GROUND,ceiling)
    this.velocity.y=0
   }
  }
  if(this.velocity.lengthSq()<1e-6)this.velocity.set(0,0,0)
  return true
 }
}
