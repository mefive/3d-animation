from director import *
from render import ff,color,grade
import subprocess as sp,time
from concurrent.futures import ThreadPoolExecutor
def paint(k,n,preview):
 width,height,step,samples=(768,432,max(1,(n*24-1)//2),1) if preview else (1920,1080,1,8)
 out=work/(k+('.jpg' if preview else '.tmp.mp4'))
 start=time.monotonic()
 with sp.Popen([str(here/'artifacts/reel'),k,str(width),'0',str(n*24),str(step),str(samples)],cwd=work,stdout=sp.PIPE) as proc:
  filters=grade+(',scale=400:226,tile=3x1' if preview else '')
  args=['-frames:v','1','-q:v','2'] if preview else ['-c:v','libx264','-crf','12','-preset','fast','-g','48',*color]
  sp.run([ff,'-loglevel','error','-y','-f','rawvideo','-pixel_format','bgra','-s',f'{width}x{height}','-r','24','-i','pipe:0','-vf',filters,*args,str(out)],stdin=proc.stdout,check=True)
 if proc.returncode:raise RuntimeError(k)
 if not preview:out.replace(work/(k+'.mp4'))
 print('DONE',k,round(time.monotonic()-start,2),flush=True)
if __name__=='__main__':
 preview='--proof' in sys.argv
 keys=[k for k in sys.argv[1:] if k.startswith('f')]
 for k,src,n,caption in cuts:
  if k in moves and (not keys or k in keys):paint(k,n,preview)
