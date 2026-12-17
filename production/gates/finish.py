"""Burn in animated names only on shot entrances. The last shot is a standalone bonus."""
from render import shots,work,output,folder,ff,color
import subprocess as sp
from PIL import Image,ImageDraw,ImageFilter,ImageFont
from pathlib import Path
import sys

font='/System/Library/Fonts/Supplemental/Songti.ttc'
def names(title,sub):
 im=Image.new('RGBA',(720,232))
 d=ImageDraw.Draw(im)
 def inscription(text,x,y,size,space,c):
  face=ImageFont.truetype(font,size,index=1)
  for letter in text:
   d.text((x,y),letter,fill=c,font=face,anchor='lm')
   x+=face.getlength(letter)+space
 inscription(title,91,81,57,7,'#fff6df')
 d.rectangle((94,146,135,148),'#e1bd7d')
 inscription(sub,154,146,26,2,'#fff3d2')
 a=im.getchannel('A')
 back=Image.new('RGBA',im.size)
 for r in (12,5,2):
  darkness=Image.new('RGBA',im.size,(12,9,4,0))
  darkness.putalpha(a.filter(ImageFilter.GaussianBlur(r)))
  back.alpha_composite(darkness,(0,2))
 return Image.alpha_composite(back,im)
def strip(bonus):
 for key,d,title in (shots[-1:] if bonus else shots[:-1]):
  d*=24
  entries=[(7,title,'北京  ·  1951 年夏  ·  三维复原' if key=='chao' else {'east':'铁路道口','anding':'城楼与箭楼','north':'护城河畔的箭楼','xizhi':'西直门内大街','fucheng':'城楼与门额'}.get(key,''))]
  if key=='corner':entries=[(6,'内城东南角楼','北京  ·  1951 年夏  ·  三维复原'),(274,'东便门','外城北墙东段')]
  if key=='west' or key=='market':entries=[]
  layers=[]
  for start,heading,sub in entries:
   im=names(heading,sub)
   layers.append((start,im,im.getchannel('A')))
  blank=bytes(720*232*4)
  for i in range(d):
   buf=blank
   for j,im,a in layers:
    strength=max(0,min((i-j)/13,(j+95-i)/14,1))
    if strength:
     im.putalpha(a.point([round(v*strength*strength*(3-2*strength)) for v in range(256)]))
     buf=im.tobytes()
   yield buf
def finish(bonus=False):
 clips=shots[-1:] if bonus else shots[:-1]
 title='东南角楼与东便门' if bonus else '北京六门'
 duration=sum(s for _,s,_ in clips)
 clean=output/(title+'-无字幕.mp4')
 captioned=output/(title+'-1951.mp4')
 f=work/(title+'.txt')
 f.write_text(''.join('file '+k+'.mp4\n' for k,_,_ in clips))
 base=[ff,'-v','error','-y']
 music=(['-ss','44'] if bonus else [])+['-i',str(folder/'北京六门.wav')]
 args=[*base,'-f','concat','-safe','0','-i',str(f),*music,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-t',str(duration),'-movflags','+faststart']
 if bonus:args+=['-af','afade=t=in:d=0.65']
 sp.run([*args,str(clean)],check=True)
 with sp.Popen([*base,'-i',str(clean),'-f','rawvideo','-pix_fmt','rgba','-s','720x232','-r','24','-i','pipe:0','-filter_complex','[0:v][1:v]overlay=0:H-h:shortest=1[v]','-map','[v]','-map','0:a','-c:v','libx264','-preset','fast','-threads','10','-crf','16','-g','48',*color,'-c:a','copy','-movflags','+faststart',str(captioned)],stdin=sp.PIPE) as p:
  for frame in strip(bonus):p.stdin.write(frame)
 if p.returncode:raise RuntimeError(captioned)
 print(captioned)
if __name__=='__main__':finish('--bonus' in sys.argv)
