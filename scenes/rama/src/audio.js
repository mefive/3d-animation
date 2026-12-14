// Everything is synthesized locally, including the impulse-like reflections in the hall.
export function soundscape(){
 let ctx,bus,wind,hum,chime,enabled=false,echo,nearby,source,filter,wash,engine,foot,lastStep=0
 function init(){
   ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
   const level=()=>{const node=ctx.createGain();node.gain.value=0;return node}
   const delay=ctx.createDelay(1),feedback=level()
   delay.delayTime.value=.36;feedback.gain.value=.33;echo=level()
   delay.connect(feedback);feedback.connect(delay);delay.connect(echo);echo.connect(bus)
   const tones=(freqs,out=bus)=>{
     const mix=level();mix.connect(out)
     freqs.forEach(f=>{const osc=ctx.createOscillator();osc.frequency.value=f;osc.connect(mix);osc.start()})
     return mix.gain
   }
   hum=tones([40,40.3,60,80.1,120]);chime=tones([146.83,220,293.76,369.99,440.2])
   source=ctx.createPanner()
   source.panningModel='HRTF';source.distanceModel='inverse';source.refDistance=5;source.rolloffFactor=.55
   source.connect(bus);source.connect(delay)
   nearby=tones([176.3,264,441,530.8],source)
   engine=tones([31,31.5,67,68])
   const b=ctx.createBuffer(1,ctx.sampleRate*6,ctx.sampleRate),data=b.getChannelData(0)
   for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
   const noise=ctx.createBufferSource()
   noise.buffer=b;noise.loop=true;noise.start()
   function band(hz,type){
     const node=level(),low=ctx.createBiquadFilter()
     low.type=type;low.frequency.value=hz;noise.connect(low);low.connect(node);node.connect(bus)
     return [node,low]
   }
   const [air,cut]=band(430,'lowpass');wind=air.gain;filter=cut.frequency
   const [water]=band(1200,'bandpass');wash=water.gain
   const [steps]=band(180,'lowpass');foot=steps.gain;steps.connect(delay)
 }
 return {
  toggle(){
   if(!ctx)init()
   ctx.resume();enabled=!enabled;bus.gain.setTargetAtTime(enabled?.64:0,ctx.currentTime,.18);return enabled
  },
  update(t,flash,door,sound){
   if(!ctx||!enabled)return
   const now=ctx.currentTime
   const {storm=0,drive=0,flash:thunder=0,indoors,water,step=0,speed=0,active=0}=sound||{}
   function adjust(p,value,lag=.12){p.setTargetAtTime(value,now,lag)}
   adjust(wind,.035+door*.35+flash*.28+.21*storm+.083*Math.min(1,speed/600))
   adjust(filter,indoors?270:430+storm*1110)
   adjust(hum,.041+.039*door+.072*flash+.042*drive)
   adjust(chime,t>36?.027*Math.exp(-Math.abs(t-40)*.21):0,.57)
   adjust(engine,drive*.042+thunder*.16)
   adjust(echo.gain,indoors?.53:.17)
   adjust(wash,water?.067+.029*Math.sin(now*1.7)+storm*.11:storm*.043)
   if(step>lastStep&&Math.floor(step/2.8)!==Math.floor(lastStep/2.8)){
     foot.cancelScheduledValues(now);foot.setValueAtTime(.27,now);foot.setTargetAtTime(0,now+.021,.04)
   }
   lastStep=step
   if(sound){
     // Transform into the listener frame, preserving bearing in any city orientation.
     const v=sound.source.clone().sub(sound.cam.position).applyQuaternion(sound.cam.quaternion.clone().invert())
     v.multiplyScalar(90)
     adjust(source.positionX,v.x,.04);adjust(source.positionY,v.y,.04);adjust(source.positionZ,v.z,.04)
   }
   adjust(nearby,.039*active*(.73+.27*Math.sin(now*3.7)))
  },
  visibility(){if(ctx)document.hidden?ctx.suspend():ctx.resume()}
 }
}
