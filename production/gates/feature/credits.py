"""Typographic layers, motion and distribution encodes for the feature."""
from assemble import *
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
font='/System/Library/Fonts/Supplemental/Songti.ttc'
tmp=here/'artifacts'
blocks=[('北京六门','一九五一年夏',8.14,14.88),('朝阳门','内城东垣',15.42,20.27),('东直门','内城东垣',40.3,44.94),('安定门','内城北垣',65.39,70.64),('德胜门','内城北垣',94.26,99.32),('西直门','内城西垣',115.28,120.48),('阜成门','内城西垣',140.27,144.88)]
def make_layer(index):
 title,sub,t0,t1=blocks[index]
 hero=index==0
 w,h=(720,1080) if hero else (654,336)
 k=2
 m=Image.new('L',(w*k,h*k))
 pen=ImageDraw.Draw(m)
 def text(x,y,txt,size,pitch=0,vertical=False,face=1):
  ft=ImageFont.truetype(font,size*k,index=face)
  for letter in txt:
   pen.text((round(x*k),round(y*k)),letter,fill=255,font=ft,anchor='mm')
   if vertical:y+=pitch
   else:x+=pitch
 def line(x,y,x2,y2,d):
  pen.line((x*k,y*k,x2*k,y2*k),fill=255,width=round(k*d))
 if hero:
  text(389,256,title,169,183,True)
  text(258,295,sub,35,47,True)
  line(258,579,258,685,1.6)
  pen.ellipse((254*k,692*k,262*k,700*k),fill=255)
 else:
  text(139,177,title,77,89)
  text(179,101,sub,28,36,False)
  line(104,101,142,101,2.2)
  line(319,101,357,101,2.2)
 a=m.resize((w,h),Image.Resampling.LANCZOS)
 rng=np.random.default_rng(1951)
 y,x=np.mgrid[:h,:w]
 patina=1+.022*rng.normal(size=(h,w))+.024*np.cos(.014*y+.01*x)
 patina*=1.-.071*y/h
 color=np.maximum(0,np.minimum(255,patina[:,:,None]*np.array([255,237,195]) if hero else patina[:,:,None]*np.array([255,247,224])))
 foreground=Image.fromarray(color.astype('uint8')).convert('RGBA')
 foreground.putalpha(a)
 mask=116*np.exp(-((x-350)/199)**2-((y-523)/449)**4)*np.minimum(1,np.minimum(y,h-y)/106)*np.minimum(1,np.minimum(x,w-x)/90) if hero else 121*np.exp(-((x-164)/227)**2-((y-154)/131)**2)*np.minimum(1,x/72)
 layer=Image.new('RGBA',(w,h),(17,23,22,0))
 layer.putalpha(Image.fromarray(mask.astype('uint8')))
 for r,dy in ([(20,6),(6,3),(2,2)] if hero else [(12,4),(4,2),(1,1)]):
  shade=Image.new('RGBA',(w,h),(22,16,11,0))
  shade.putalpha(a.filter(ImageFilter.GaussianBlur(r)))
  layer.alpha_composite(shade,(0,dy))
 layer.alpha_composite(foreground)
 if hero:
  seal=Image.new('RGBA',(55,152),(150,40,19,251))
  st=ImageDraw.Draw(seal)
  st.rounded_rectangle((3,3,51,148),radius=3,outline=(253,211,168),width=1)
  for j,letter in enumerate('三维复原'):
   st.text((27,22+j*35),letter,font=ImageFont.truetype(font,30,index=1),fill='#fff2d7',anchor='mm')
  layer.alpha_composite(seal,(230,717))
 layer.save(tmp/f'label{index}.png')
def encode():
 # Use transparent layers with timed fades. Overlay in actual frame time and preserve the audio master.
 src=[ff,'-v','error','-y','-i',str(clean)]
 graph=[]
 prev='0:v'
 for j,(name,sub,a,b) in enumerate(blocks):
  make_layer(j)
  src+=['-framerate','24','-loop','1','-t',str(b-a+.125),'-i',str(tmp/f'label{j}.png')]
  fade=.74 if j==0 else .46
  graph.append(f'[{j+1}:v]format=rgba,fade=t=in:st=0:d={fade}:alpha=1,fade=t=out:st={b-a-fade}:d={fade}:alpha=1,setpts=PTS+{a}/TB[title{j}]')
  pos='600:0' if not j else '0:H-h'
  graph.append(f'[{prev}][title{j}]overlay={pos}:eof_action=pass:repeatlast=0[o{j}]')
  prev=f'o{j}'
 graph.append(f'[{prev}]fade=t=out:st=178.3:d=1.66[v]')
 sp.run([*src,'-filter_complex',';'.join(graph),'-map','[v]','-map','0:a','-t','180','-c:v','libx264','-preset','fast','-threads','11','-crf','15','-g','48',*color,'-c:a','copy','-movflags','+faststart',str(final)],check=True)
def share():
 sp.run([ff,'-v','error','-y','-i',str(final),'-c:v','libx264','-preset','fast','-threads','10','-crf','21','-maxrate','9500k','-bufsize','19000k',*color,'-c:a','copy','-movflags','+faststart',str(small)],check=True)
if __name__=='__main__':
 if '--sample' in sys.argv:
  for j,sec in [(0,11),(1,18),(2,42)]:
   make_layer(j)
   pos='600:0' if j==0 else '0:H-h'
   sp.run([ff,'-v','error','-y','-ss',str(sec),'-i',str(clean),'-i',str(tmp/f'label{j}.png'),'-filter_complex',f'[0:v][1:v]overlay={pos},scale=820:-2','-frames:v','1','-q:v','1',str(work/f'sample{j}.jpg')],check=True)
 else:
  if '--share' not in sys.argv:encode()
  share()
