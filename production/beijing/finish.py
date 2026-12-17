"""Composite the corrected 3-D inscription pass, grade and encode the 24fps master."""
import os, sys, math, json, subprocess, shutil, wave
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageStat
import numpy as np
root=Path(__file__).resolve().parents[2]
film=root/'films/beijing-1951'
cache=film/'artifacts';out=film/'output';out.mkdir(exist_ok=True)
ff=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not ff:
 import imageio_ffmpeg
 ff=imageio_ffmpeg.get_ffmpeg_exe()
def compose(f):
 im=Image.open(cache/'frames'/f'{f:04}.png').convert('RGB')
 assert im.size==(1920,1080)
 j=cache/'plaques'/f'{f:04}.json'
 if f<=240 and j.exists() and not os.environ.get("CLEAN_RENDER"):
  x,y,w,h,rects=json.loads(j.read_text())
  patch=Image.open(j.with_suffix('.png')).convert('RGB')
  assert patch.size==(w,h),(f,patch.size,(w,h))
  for x0,y0,x1,y1 in rects:
   box=(x0-x,y0-y,x1-x,y1-y)
   part=patch.crop(box)
   alpha=Image.new('L',part.size)
   ImageDraw.Draw(alpha).rectangle((6,6,x1-x0-7,y1-y0-7),255)
   im.paste(part,(x0,y0),alpha.filter(ImageFilter.GaussianBlur(2.6)))
 return im
grade='hqdn3d=0.65:0.45:1.45:1.05,curves=all=0/0.02 0.22/0.167 0.53/0.51 0.8/0.828 1/0.992,colorbalance=rs=-0.015:gs=0.002:bs=0.012:rh=0.022:gh=0.007:bh=-0.019:pl=1,eq=saturation=0.94,unsharp=5:5:0.32:3:3:0,vignette=PI/7,noise=alls=2:allf=t+u'
def encode(start,end,path):
 assert all((cache/'frames'/f'{i:04}.png').exists() for i in range(start,end+1))
 cmd=[ff,'-nostdin','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','pipe:0','-ss',str((start-1)/24),'-i',str(film/'Qianmen.wav'),'-vf',grade+',scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-t',str((end-start+1)/24),'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','15','-preset','medium','-threads','7','-c:a','aac','-b:a','256k','-ar','48000','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1','-movflags','+faststart','-metadata','title=一九五一年夏 · 前门','-metadata','comment=历史场景三维复原，非实拍影像。',str(path)]
 with subprocess.Popen(cmd,stdin=subprocess.PIPE) as process:
  for i in range(start,end+1):
   frame=compose(i);process.stdin.write(frame.tobytes())
   if i%48==0:print(i,flush=True)
  process.stdin.close()
  if process.wait():raise RuntimeError('encoding failed')
if __name__=='__main__':
 if '--preview' in sys.argv:
  encode(1,192,cache/'first8.mp4')
 elif '--stills' in sys.argv:
  for i in [1,146,181,220]:
   path=cache/f'colour{i}.png'
   subprocess.run([ff,'-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-i','pipe:0','-vf',grade+',scale=1152:648','-frames:v','1',str(path)],input=compose(i).tobytes(),check=True)
 else:
  with wave.open(str(film/'Qianmen.wav')) as w:assert w.getnframes()==960000 and w.getnchannels()==2
  encode(1,480,out/'前门之夏-1951.mp4')
  subprocess.run([ff,'-v','error','-y','-i',str(out/'前门之夏-1951.mp4'),'-i',str(film/'Qianmen.wav'),'-map','0:v:0','-map','1:a:0','-t','20','-c:v','libx264','-crf','22','-preset','fast','-threads','6','-c:a','aac','-b:a','160k','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1','-movflags','+faststart',str(out/'前门之夏-分享版.mp4')],check=True)
