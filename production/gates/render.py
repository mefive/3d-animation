from pathlib import Path
import subprocess as sp,sys,time,os,shutil
from camera import shots
here=Path(__file__).resolve().parent
folder=here.parents[1]/'films/gates-1951'
work=folder/'artifacts'
output=folder/'output'
ff=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not ff:
 import imageio_ffmpeg
 ff=imageio_ffmpeg.get_ffmpeg_exe()
grade="scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,curves=all=0/0.012 0.22/0.189 0.53/0.51 0.8/0.856 1/0.986,eq=saturation=0.91,unsharp=5:5:0.44:3:3:0,vignette=PI/8"
color=['-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1']
def render(key,n):
 start=time.monotonic()
 with sp.Popen([str(here/'artifacts/paint'),key,'1920','0',str(n*24),'1','8'],cwd=work,stdout=sp.PIPE) as gpu:
  sp.run([ff,'-y','-loglevel','error','-f','rawvideo','-pixel_format','bgra','-s','1920x1080','-r','24','-i','pipe:0','-vf',grade,'-c:v','libx264','-crf','12','-preset','fast','-g','48',*color,str(work/(key+'.tmp.mp4'))],stdin=gpu.stdout,check=True)
 if gpu.returncode:raise RuntimeError(key)
 (work/(key+'.tmp.mp4')).replace(work/(key+'.mp4'))
 print(key,round(time.monotonic()-start,2),flush=True)
if __name__=='__main__':
 for key,d,title in shots:
  if key in sys.argv or len(sys.argv)==1:render(key,d)
