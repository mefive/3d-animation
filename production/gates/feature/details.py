"""Deterministic detail pass shared by the mesh cache and Blender assembly."""
from math import pi
from random import Random
from struct import unpack_from,pack

def refine(key,original):
 rng=Random(5106)
 d={k:list(rows) for k,rows in original.items()}
 def put(n,x,y,z=0,a=0,sx=1,sy=1,sz=1,v=0):
  d.setdefault(n,[]).append((x,y,z,a,sx,sy,sz,v))
 def tree(x,y,scale):
  put('Elm'+str(rng.randrange(3)),x,y,0,rng.random()*6.28,scale,scale,scale)
 if key in ('f01','f16','f18','f19','f31'):
  # The poles on opposite sides of the bridge are 42 m apart; span the full gap.
  d['Telegraph']=[(*r[:4],42/32,*r[5:]) if abs(r[0]+21)<.1 and abs(r[1]+152)<.1 else r for r in d['Telegraph']]
 if key in ('f15','f07','f32','f03','f29'):
  kept=[]
  for r in d.get('Grove',[]):
   x,y=r[:2]
   if abs(x)<415 and abs(y)<125:tree(x,y,r[4]*.93)
   else:kept.append(r)
  d['Grove']=kept
  for j in range(43):
   x=rng.choice((-1,1))*rng.uniform(125,460)
   tree(x,rng.uniform(-97,-55),rng.uniform(.6,1.38))
 if key in ('f03','f06','f12','f15'):
  for j in range(2):
   for i in range(-17,18):
    if abs(i)<=1:continue
    put('YardMid'+str(rng.randrange(3)),i*22,-179-33*j,.01,pi/2,.92,.72,rng.uniform(.8,1.21))
    if i%2==0:tree(i*22-5,-156-33*j,rng.uniform(.76,1.25))
  if key in ('f03','f06'):
   for i in range(-23,24):
    if abs(i)<4:continue
    tree(i*12+rng.uniform(-2,2),rng.uniform(-88,-71),rng.uniform(.68,1.35))
   for i in range(-6,6):
    if abs(i)<2:continue
    put('Frontage'+str(i%5),i*11,-148,.04,pi,1,.84,1)
 if key=='f19':
  for k in (-1,1):
   for j in range(4):
    put('Stand1',k*(14+j*3.55),-64+j*.58,.04)
    for m in range(4):
     put('Citizen'+str(m%3),k*(14+j*3.55)+rng.uniform(-1,1),-62+1.4*m+1.4*rng.random(),.035,pi,.995,1,1,.27)
   for j in range(18):put('Weeds',k*rng.uniform(27,30),rng.uniform(-96,-53))
   for j in range(7):tree(k*rng.uniform(39,47),-61-j*9,rng.uniform(.54,1))
  put('Road',0,-51.4,-.13,0,6.1,55,.2)
  for i in range(8):put('Citizen'+str(i%3),rng.uniform(-4,4),-52+3*i,.08,pi,1,1,1,.92)
 return d
def detail_cache(key,raw):
 n,count=unpack_from('II',raw)
 pos=8;d={}
 for _ in range(count):
  label,size=unpack_from('40sI',raw,pos);pos+=44
  d[label.split(b'\0')[0].decode()]=[unpack_from('8f',raw,pos+i*32) for i in range(size)]
  pos+=32*size
 d=refine(key,d)
 out=bytearray(pack('II',n,len(d)))
 for label,rows in d.items():
  out+=pack('40sI',label.encode(),len(rows))
  for row in rows:out+=pack('8f',*row)
 return bytes(out)+raw[pos:]
