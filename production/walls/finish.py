"""Assemble the independent shots and composite lower-left captions over a clean master."""
from render import ff, output,work,folder,color,shots
from PIL import Image,ImageFont,ImageFilter,ImageDraw
import subprocess as sp
import sys

master=output/'城墙上的北京-4K无字幕.mp4'
length=sum(s for _,s,_ in shots)
size=(1240,450)
font='/System/Library/Fonts/Supplemental/Songti.ttc'

def assemble():
    output.mkdir(exist_ok=True)
    (work/'list.txt').write_text(''.join(f'file {name}_4k.mp4\n' for name,_,_ in shots))
    sp.run([ff,'-v','error','-y','-f','concat','-safe','0','-i',str(work/'list.txt'),'-i',
            str(folder/'城墙上的北京.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac',
            '-b:a','296k','-t',str(length),'-movflags','+faststart',str(master)],check=True)

def caption(name,title):
    layer=Image.new('RGBA',size)
    draw=ImageDraw.Draw(layer)
    def line(text,x,y,pt,spacing,ink):
        face=ImageFont.truetype(font,pt,index=1)
        for letter in text:
            draw.text((round(x),y),letter,font=face,fill=ink,anchor='lm')
            x+=face.getlength(letter)+spacing
    if name=='city':
        line('城墙上的北京',177,164,132,18,'#fff9eb')
        draw.rectangle((184,289,282,293),fill='#efd19b')
        line('1951 年夏  ·  三维复原',316,288,54,6,'#fff2d6')
    else:
        draw.rectangle((182,207,188,292),fill='#efd19b')
        line('德胜门箭楼' if name=='north' else title,224,246,92,14,'#fff9eb')
    a=layer.getchannel('A')
    backing=Image.new('RGBA',size)
    for blur,dy in [(19,4),(4,3)]:
        ink=Image.new('RGBA',size,(14,12,6,0))
        ink.putalpha(a.filter(ImageFilter.GaussianBlur(blur)))
        backing.alpha_composite(ink,(0,dy))
    return Image.alpha_composite(backing,layer)

def stream():
    empty=bytes(size[0]*size[1]*4)
    for name,seconds,title in shots:
        if name=='return':
            for _ in range(seconds*24):yield empty
            continue
        layer=caption(name,title)
        alpha=layer.getchannel('A')
        still=layer.tobytes()
        for frame in range(seconds*24):
            end=112 if name=='city' else 87
            k=min((frame-3)/12,(end-frame)/14)
            if k<=0:yield empty
            elif k>=1:yield still
            else:
                layer.putalpha(alpha.point([round(v*k*k*(3-2*k)) for v in range(256)]))
                yield layer.tobytes()

def label(share):
    target=output/('城墙上的北京-分享版.mp4' if share else '城墙上的北京-1951-4K.mp4')
    vf='[0:v][1:v]overlay=0:H-h:format=yuv420:shortest=1'
    if share:vf+=',scale=1920:1080:flags=lanczos'
    args=[ff,'-v','error','-y','-i',str(master),'-f','rawvideo','-pix_fmt','rgba',
          '-s','%dx%d'%size,'-r','24','-i','pipe:0','-filter_complex',vf+'[v]',
          '-map','[v]','-map','0:a','-t',str(length),'-c:v','libx264','-preset','fast',
          '-threads','10','-crf','21' if share else '16','-g','48',*color,'-c:a','copy',
          '-movflags','+faststart',str(target)]
    with sp.Popen(args,stdin=sp.PIPE) as proc:
        for frame in stream():proc.stdin.write(frame)
    if proc.returncode:raise RuntimeError(target)
    print(target,flush=True)

if __name__=='__main__':
    if '--existing' not in sys.argv:assemble()
    if '--share' not in sys.argv:label(False)
    if '--4k' not in sys.argv:label(True)
