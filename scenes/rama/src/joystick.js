// Keep movement separate from canvas gestures and physical keyboard state.
export function joystick(root){
 const stick=root.querySelector('#stick'),thumb=stick.firstElementChild
 const lift=root.querySelector('#lift')
 const axes={x:0,y:0,z:0}
 let owner=null,centerX,centerY,radius
 const vertical=new Map()
 function position(x,z){
   const distance=Math.hypot(x,z)
   const reach=Math.min(distance/radius,1)
   const power=Math.max(0,(reach-.1)/.9)
   const dx=x/(distance||1),dz=z/(distance||1)
   axes.x=dx*power
   axes.z=dz*power
   thumb.style.transform=power?'translate('+dx*reach*radius+'px,'+dz*reach*radius+'px)':''
 }
 function center(){
   owner=null
   axes.x=axes.z=0
   thumb.style.transform=''
   stick.classList.remove('held')
 }
 function reset(){
   center()
   vertical.clear()
   axes.y=0
   for(const b of lift.children)b.classList.remove('held')
 }
 function setFlight(enabled){
   reset()
   lift.hidden=!enabled
 }
 function updateLift(){
   axes.y=0
   for(const b of lift.children){
     const held=[...vertical.values()].includes(b)
     b.classList.toggle('held',held)
     if(held)axes.y+=Number(b.dataset.lift)
   }
 }
 function drag(e){
   if(e.pointerId===owner)position(e.clientX-centerX,e.clientY-centerY)
 }
 stick.onpointerdown=e=>{
   if(owner!==null||e.button!==0)return
   const rect=stick.getBoundingClientRect()
   centerX=rect.left+rect.width/2
   centerY=rect.top+rect.height/2
   radius=(rect.width-thumb.offsetWidth)/2
   owner=e.pointerId
   stick.classList.add('held')
   stick.setPointerCapture(owner)
   drag(e)
 }
 stick.onpointermove=drag
 for(const button of lift.children)button.onpointerdown=e=>{
   if(e.button!==0)return
   button.setPointerCapture(e.pointerId)
   vertical.set(e.pointerId,button)
   updateLift()
 }
 function release(e){
   if(e.pointerId===owner)center()
   if(vertical.delete(e.pointerId))updateLift()
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(type,release)
 root.oncontextmenu=e=>e.preventDefault()
 window.addEventListener('blur',reset)
 window.addEventListener('resize',reset)
 document.addEventListener('visibilitychange',reset)
 return {axes,reset,setFlight}
}
