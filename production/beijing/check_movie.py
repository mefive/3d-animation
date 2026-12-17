import sys,subprocess,os,re,shutil,struct
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[2]/'films/beijing-1951'
ff=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not ff:
 import imageio_ffmpeg
 ff=imageio_ffmpeg.get_ffmpeg_exe()
for movie in (root/'output').glob('*.mp4'):
 print(movie.name)
 info=subprocess.run([ff,'-i',str(movie)],capture_output=True).stderr.decode()
 print('\n'.join(l.strip() for l in info.splitlines() if 'Duration:' in l or 'Stream #' in l))
 assert all(x in info for x in ('1920x1080','24 fps','48000 Hz','stereo','00:00:20.00'))
 result=subprocess.check_output([ff,'-v','error','-xerror','-i',str(movie),'-map','0:v:0','-vf','scale=320:180','-pix_fmt','rgb24','-f','rawvideo','pipe:1'])
 frames=np.frombuffer(result,dtype=np.uint8).reshape(-1,180,320,3)
 assert len(frames)==480
 luma=frames.mean(axis=(1,2,3));assert 18<luma.min() and luma.max()<232
 delta=np.abs(np.diff(frames.astype(np.int16),axis=0)).mean(axis=(1,2,3))
 print('cut candidates',np.argsort(delta)[-5:]+2,'average brightness',luma.mean(),'min. change',delta.min())
 assert set([121,241,361])==set(np.argsort(delta)[-3:]+2)
 assert delta.min()>.1
 audio=subprocess.check_output([ff,'-v','error','-xerror','-i',str(movie),'-map','0:a:0','-f','s16le','pipe:1'])
 a=np.frombuffer(audio,dtype='<i2').reshape(-1,2)
 print('audio samples',len(a),'peak',abs(a.astype(float)).max()/32768,'L-R rms',np.std(a[:,0]-a[:,1]))
 assert abs(len(a)-960000)<1024 and np.std(a[:,0]-a[:,1])>50
 sheet=Image.new('RGB',(1280,720))
 for i,j in enumerate([1,62,118,120,121,146,209,240,241,285,323,360,361,392,442,480]):
  sheet.paste(Image.fromarray(frames[j-1]),(320*(i%4),180*(i//4)))
 sheet.save(root/'artifacts'/(movie.stem+'-review.jpg'),quality=94)
