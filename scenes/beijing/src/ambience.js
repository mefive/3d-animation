// Locally synthesized outdoor ambience. Audio starts only after an explicit request.
export function ambience(){
 let ctx,master,rail,rumble,air,where,birdAt=1,tramAt=2,cycleAt=4,enabled=false
 function init(){
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
  where=ctx.createStereoPanner();where.connect(master)
  rail=ctx.createGain();rail.gain.value=0;rail.connect(where)
  const buffer=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate)
  const channel=buffer.getChannelData(0)
  for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
  function noise(freq,dest){
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
   src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.frequency.value=freq
   src.connect(filter).connect(g).connect(dest);g.gain.value=.05;src.start()
   return g
  }
  air=noise(420,master);rumble=noise(1600,rail);rumble.gain.value=.18
  for(const [f,a] of [[53,.066],[112,.036],[218,.011]]){
   const o=ctx.createOscillator(),g=ctx.createGain()
   o.frequency.value=f;g.gain.value=a;o.connect(g).connect(rail);o.start()
  }
 }
 function tone(t,f,d,a,target,hz2=f){
  const o=ctx.createOscillator(),g=ctx.createGain()
  o.frequency.value=f;o.frequency.linearRampToValueAtTime(hz2,t+d)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.009)
  g.gain.exponentialRampToValueAtTime(.0001,t+d)
  o.connect(g).connect(target);o.start(t);o.stop(t+d+.01)
 }
 function toggle(){
  if(!ctx)init()
  enabled=!enabled
  if(enabled)ctx.resume()
  master.gain.setTargetAtTime(enabled?.57:0,ctx.currentTime,.066)
  return enabled
 }
 function update(camera,train,people){
  if(!enabled)return
  const t=ctx.currentTime,h=camera.position.y
  const distance=train?.distance??99999
  air.gain.setTargetAtTime(.047+.021*Math.sin(t*.63),t,.22)
  rail.gain.setTargetAtTime(Math.max(0,Math.min(.78,11/(distance+5)-.043)),t,.13)
  where.pan.setTargetAtTime(train?.pan??0,t,.1)
  if(t>tramAt&&distance<87){
   for(let dt of [0,.43])for(let [f,g] of [[785,.13],[794,.043],[2065,.034],[3284,.02]])
    tone(t+dt,f,1.48,g,rail)
   tramAt=t+13+Math.random()*9
  }
  if(t>cycleAt&&h<12&&people>6){
   tone(t,1621,.84,.026,master);tone(t+.092,1635,.72,.023,master)
   cycleAt=t+7+Math.random()*13
  }
  if(t>birdAt&&h<125){
   const f=2750+730*Math.random()
   tone(t,f,.19,.017,master,f*1.27);tone(t+.235,f*1.19,.23,.013,master,f*.91)
   birdAt=t+5+Math.random()*8
  }
 }
 document.addEventListener('visibilitychange',()=>{
  if(!ctx||!enabled)return
  if(document.hidden)ctx.suspend()
  else ctx.resume()
 })
 return {toggle,update,active:()=>enabled}
}
