"""Check streams, cut frames and the decoded difference between labelled and clean reels."""
from assemble import *
import numpy as np
cutpoints=np.cumsum([d*24 for key,src,d,label in cuts])
def read(file,video):
 args=['-map','0:v','-vf','scale=160:90','-pix_fmt','gray','-f','rawvideo'] if video else ['-map','0:a','-f','s16le']
 return sp.check_output([ff,'-v','error','-xerror','-i',str(file),*args,'pipe:1'])
for file in [clean,final,small]:
 meta=sp.run([ff,'-hide_banner','-i',str(file)],capture_output=True,text=True).stderr
 print(file.name,*[l.strip() for l in meta.splitlines() if 'Duration:' in l or 'Stream #' in l],sep='\n',flush=True)
 for x in ('00:03:00.00','1920x1080','24 fps','48000 Hz, stereo'):assert x in meta,x
 frames=np.frombuffer(read(file,True),np.uint8).reshape(-1,90,160)
 sound=np.frombuffer(read(file,False),'<i2').reshape(-1,2)
 assert len(frames)==4320 and abs(len(sound)-8640000)<1024
 assert np.min(frames[:4275].mean(axis=(1,2)))>17
 assert np.max(np.abs(sound.astype('i4')))<32767
 delta=np.abs(np.diff(frames.astype('i2'),axis=0)).mean(axis=(1,2))
 print('Frames/samples',len(frames),len(sound),'delta range',delta.min(),delta.max())
 print('Cuts',cutpoints[:-1],delta[cutpoints[:-1]-1].round(1),flush=True)
 assert min(delta[cutpoints[:-1]-1])>9
 other=delta.copy();other[cutpoints[:-1]-1]=0
 print('Top non-cut changes',[(round((i+1)/24,3),round(float(other[i]),1)) for i in np.argsort(other)[-6:]],flush=True)
 if file==clean:
  original=frames;mix=sound
 else:
  from credits import blocks
  assert np.array_equal(sound,mix)
  assert frames[-1].mean()<3
  for j,(_,_,a,b) in enumerate(blocks):
   i=round((a+b)*12)
   region=np.abs(frames[i].astype('f')-original[i])
   region=region[:,49:112] if not j else region[65:85,5:39]
   print(j,region.mean().round(2),region.max(),flush=True)
   assert region.max()>40
