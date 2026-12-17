"""Native 4K offline render. The binary geometry and transforms originate in the Blender build."""
from pathlib import Path
from camera import shots
import os,sys,subprocess as sp,shutil,time
root=Path(__file__).resolve().parent
folder=root.parents[1]/'films/walls-1951'
work=folder/'artifacts'
output=folder/'output'
ff=os.environ.get('FFMPEG') or shutil.which('ffmpeg')
if not ff:
 import imageio_ffmpeg
 ff=imageio_ffmpeg.get_ffmpeg_exe()
grade='scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,curves=all=0/0.011 0.23/0.185 0.53/0.505 0.8/0.846 1/0.988,eq=saturation=0.94,unsharp=5:5:0.39:3:3:0,vignette=PI/8'
color=['-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-bsf:v','h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1']
def paint(name,seconds):
 dest=work/(name+'_4k.mp4')
 if dest.exists():return
 temp=work/(name+'.pending.mp4')
 start=time.monotonic()
 render=sp.Popen([str(root/'artifacts/paint'),name,'3840','0',str(seconds*24),'1','4'],cwd=work,stdout=sp.PIPE)
 result=sp.Popen([ff,'-nostdin','-loglevel','error','-y','-f','rawvideo','-pix_fmt','bgra','-s','3840x2160','-r','24','-i','pipe:0','-filter_threads','5','-vf',grade,'-an','-c:v','libx264','-preset','fast','-threads','10','-crf','13','-g','48',*color,str(temp)],stdin=render.stdout)
 render.stdout.close()
 assert result.wait()==0 and render.wait()==0
 temp.replace(dest)
 print('DONE',name,round(time.monotonic()-start,1),flush=True)
if __name__=='__main__':
 for name,seconds,title in shots:paint(name,seconds)
