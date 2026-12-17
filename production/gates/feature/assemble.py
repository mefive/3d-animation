from director import *
from render import ff,color
import subprocess as sp
audio=destination/'北京六门·立体声混音.wav'
clean=destination/'北京六门·无字幕.mp4'
final=destination/'北京六门·1951年夏.mp4'
small=destination/'北京六门·分享版.mp4'
if __name__=='__main__':
 listing=work/'feature.txt'
 listing.write_text(''.join('file '+k+'.mp4\n' for k,_,_,_ in cuts))
 assert all((work/(k+'.mp4')).is_file() for k,s,d,l in cuts)
 sp.run([ff,'-v','error','-y','-f','concat','-safe','0','-i',str(listing),'-i',str(audio),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-t','180','-movflags','+faststart',str(clean)],check=True)
 print(clean)
