"""Final reel. Each row is a separate camera on an existing three-dimensional location."""
from pathlib import Path
from details import detail_cache
import sys,struct,math
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
import camera
folder=here.parents[2]/'films/gates-1951'
work=folder/'artifacts'
destination=folder/'终版'
moves={}
cuts=[]
def take(set_id,seconds,label,start,end,look,finish,mm,mm2=None,bow=(0,0,0),light=(.8,-.6,.4),center=(0,0),radius=183):
 key='f%02d'%(len(cuts)+1)
 cuts.append((key,set_id,seconds,label))
 moves[key]=(start,end,look,finish,mm,mm2 or mm,bow,light,center,radius)
def keep(key):
 _,secs,cap=next(r for r in camera.shots if r[0]==key)
 cuts.append((key,key,secs,cap))
# 0–15 | Pre-dawn. Glide over the moat, follow brick merlons, rise to the main title.
take('north',4,'拂晓',(76,-186,-1.8),(57,-183,2.1),(10,-127,11),(6,-127,14),35,32,light=(-.26,.91,.17),center=(0,-120))
take('east',4,'城砖',(108,-10.95,11.65),(80,-10.5,15.4),(85,-8.6,13.4),(12,-9,15),43,39,light=(.85,-.35,.24),center=(78,0))
take('chao',7,'北京六门',(151,-34,28),(122,-62,44),(0,-31,18),(-5,-28,19),38,34,(1,0,3),(-.98,-.14,.21))
# 15–40 | Chaoyang
keep('chao')
take('chao',5,'飞檐',(-25,-28,25),(-12,-30,29),(-8,0,25),(2,-4,27),61,57,light=(-.78,-.78,.42))
take('chao',6,'城楼与箭楼',(-104,-139,43),(-141,-56,66),(0,-44,13),(0,-37,11),40,35,(-10,-9,2),(-.78,-.78,.42))
take('east',4,'东垣',(184,4,17),(113,3,20),(37,-2,16),(16,0,18),37,35,light=(.42,-.94,.38),center=(90,0))
# 40–65 | Dongzhi
take('east',5,'道口',(-32,-63,2.15),(-18,-51,3.7),(-2,-31,4),(2,-25,5.4),50,48,light=(.42,-.94,.38))
keep('east')
take('east',5,'廊柱',(32,-21,16),(28,-9,20),(3,-8,17.5),(0,-6,19),51,49,light=(.42,-.94,.38))
take('east',5,'入城',(-4,-20,37),(1,38,33),(1,59,7),(0,105,4),34,36,(0,0,5),(.42,-.94,.38),center=(0,72))
# 65–90 | Anding
take('anding',6,'旧庙',(12,-18,21),(-11,-24,28),(0,-60,13),(0,-65,15),23,24,light=(-.79,.47,.63))
keep('anding')
take('anding',4,'街坊',(48,74,93),(15,95,94),(42,95,0),(9,116,0),35,34,light=(-.79,.47,.63),center=(0,86))
take('anding',5,'北墙',(-37,-5,37),(-103,-5,21),(-138,2,12),(-204,0,12),42,39,light=(-.79,.47,.63),center=(-130,0))
# 90–115 | Desheng
take('north',4,'桥畔',(-74,-185,-1.9),(-43,-182,.2),(-7,-153,1),(0,-148,5),42,39,light=(-.97,-.10,.34),center=(0,-120))
keep('north')
take('north',5,'箭窗',(-32,-153,17),(-17,-150,23),(-4,-128,19),(6,-128,23),54,49,light=(-.82,-.42,.32),center=(0,-125))
take('north',6,'残城台',(-76,-76,58),(-97,-114,84),(0,-65,9),(0,-56,6),29,26,light=(-.82,-.42,.32),center=(0,-69))
# 115–140 | Xizhi
keep('xizhi')
take('xizhi',4,'街檐',(-2,68,4.6),(1,52,6),(12,46,3),(8,32,3.5),40,42,light=(-.90,.78,.57),center=(0,56))
keep('west')
take('west',5,'南闸楼',(91,-51,22),(78,-36,22),(35,-19,18),(33,-17,18),39,37,light=(.86,-.67,.34))
take('west',6,'瓮城',(8,-155,61),(-86,-119,76),(0,-47,9),(0,-36,6),32,33,(-5,-8,3),(-.90,.78,.57),center=(0,-60))
# 140–165 | Fucheng
keep('fucheng')
keep('market')
take('market',5,'院落',(46,90,19),(45,80,15),(33,78,2),(33,73,2.6),36,37,light=(.8,-.55,.49),center=(15,72))
take('market',5,'瓦脊',(63,112,9),(40,108,13),(23,126,5),(2,117,5),45,42,light=(-.92,.15,.23),center=(37,106))
take('fucheng',5,'西垣',(88,16,20),(114,21,33),(0,0,19),(3,-6,19),46,43,light=(-.96,.32,.19),center=(46,0))
# 165–180 | Coda
take('east',3,'日影',(-22,-49,8),(-7,-38,7),(0,-10,9),(0,-13,8),43,48,light=(-.83,-.64,.21))
take('north',3,'暮色',(70,-155,25),(52,-173,19),(0,-120,20),(0,-121,20),50,49,light=(-.92,-.21,.19),center=(0,-108))
take('west',9,'城墙尽头',(67,-45,28),(201,-123,66),(3,-16,19),(-18,-22,30),37,36,(0,0,8),(-.99,.26,.17),center=(44,-16),radius=260)
assert sum(r[2] for r in cuts)==180
shots=[(key,d,label) for key,src,d,label in cuts]
def pose(key,u):
 if key not in moves:return camera.pose(key,u)
 a,b,c,d,l,m,bow,*_=moves[key]
 t=u*.69+.31*u*u*(3-2*u)
 return tuple(x+(y-x)*t+z*4*t*(1-t) for x,y,z in zip(a,b,bow)),camera.lerp(c,d,t),l+(m-l)*t
def prepare():
 offset=0
 for key,src,d,label in cuts:
  print(offset,key,label)
  offset+=d
  if key not in moves:continue
  data=detail_cache(key,(work/(src+'.bin')).read_bytes())
  frames=struct.unpack_from('<I',data)[0]
  with (work/(key+'.bin')).open('wb') as stream:
   stream.write(struct.pack('<I',24*d)+data[4:-28*frames])
   for i in range(d*24):
    p,target,mm=pose(key,i/(24*d-1))
    stream.write(struct.pack('<7f',*p,*target,mm))
if __name__=='__main__':prepare()
