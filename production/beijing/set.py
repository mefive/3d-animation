from kit import *
from plan import shops,yards,tracks,actors,sample
from math import *
from random import Random
from bisect import bisect_left
FILM=ROOT/'films/beijing-1951'
rng=Random(2101)
with bpy.data.libraries.load(str(ARCH/'Beijing.blend')) as (source,dest):
 dest.objects=source.objects
library={o.name:o for o in dest.objects if o and o.type=='MESH'}
def group(name):
 g=bpy.data.collections.new(name);s.collection.children.link(g);return g
houses=group('街市与院落');towers=group('正阳门建筑群');traffic=group('电车与行人');env=group('城垣与护城河')
def place(name,x,y,z=0,a=0,g=houses,scale=(1,1,1)):
 o=bpy.data.objects.new(name,library[name].data)
 g.objects.link(o);o.location=(x,y,z);o.rotation_euler.z=a;o.scale=scale
 return o
for name,pos in [('Platform',(0,0,0)),('Timber',(0,0,14.7)),('Arrow',(0,-158.4,0)),('Bridge',(0,-244.2,0)),('Paifang',(0,-303.6,.31)),('Inscription',(0,-303.6,.31)),('Station',(185,-112.2,0))]:
 place(name,*pos,g=towers)
for i,x,z,a in shops:place('Shop'+str(i),x,-z,.05,a)
for i,x,z,a in yards:place('Yard'+str(i),x,-z,0,a)
for k in [-1,1]:
 for i in range(58):
  x=k*(76+18*i)
  place('Wall',x,0,g=env)
  if i%6==1:
   box(x,-11,0,16,9,12.4,'brick')
   box(x,-11,12.4,16.4,9.16,.38,'grey')
   for j in range(-3,4):box(x+j*2.2,-15,12.78,1.6,1,1,'brick')
  if i%10==4:
   box(x,14,0,7,10,6,'brick')
 for i in range(32):
  for j in range(9):
   x=k*(110+i*24);y=42+j*32
   if i<14 and j<6:place('Yard'+str(rng.randrange(3)),x,y)
   else:
    box(x,y,0,20,11,4,'plaster')
    deck(x,y,4,21,12,3.8,'tile',5.4)
  if i>1:
   box(k*(290+i*22),-155,0,16,18,5,'brick')
   deck(k*(290+i*22),-155,5,17,19,4,'tile',7)
 for j in range(6):
  for i in range(10):
   x=k*(39+i*22)
   if j<3 and i<2:continue
   y=-224-j*11
   box(x,y,0,19,9,4,'grey');deck(x,y,4,20,10,2.65,'tile',4.5)
 for i in range(21):
  x=k*(261+i*20)
  box(x,-267,0,16.5,19,4,'grey');deck(x,-267,4,18,21,3.8,'tile',8)
# Ground and north/south banks. Bridge spans the open canal.
box(0,687,-1,4500,1582,1,'dust')
box(0,-1031,-1,4500,1534,1,'dust')
box(0,-206,-4.1,4500,130,.25,'water')
for k in [-1,1]:
 for x0,x1,z0,z1 in [(0,17,232,232),(17,70,232,193),(70,355,193,155),(355,1200,155,155)]:
  for southern in [False,True]:
   edge=(z0+24,z1+24) if southern else (z0,z1)
   z2=420 if southern else 80
   v0=(x0*k,-edge[0],.015);v1=(x1*k,-edge[1],.015)
   emit([v0,v1,(x1*k,-z2,.015),(x0*k,-z2,.015)],[(0,1,2,3)] if (k==-1)==southern else [(0,3,2,1)],'dust')
   emit([v0,v1,(x1*k,-edge[1],-4),(x0*k,-edge[0],-4)],[(0,1,2,3)],'brick')
   beam(v0,v1,.26,'grey',6)
# Extend water under the bending reach, stop ground before channel.

# Boulevard with embedded tracks and kerbs
box(0,-700,0,23.6,873,.31,'road')
box(0,-206,0,28,50,.32,'road')
box(0,-82,0,156,198,.15,'road')
for k in [-1,1]:
 for x0,x1,z0,z1 in [(0,15,232,232),(15,70,232,192),(70,78,192,191)]:
  emit([(x0*k,-z0,.278),(x1*k,-z1,.278),(x1*k,-170,.278),(x0*k,-170,.278)],[(0,1,2,3)] if k==1 else [(0,3,2,1)],'road')
for k in [-1,1]:
 box(k*13.9,-518,.04,4.1,502,.35,'stone')
 for j in range(358):
  box(k*11.89,-(268+j*1.33),.22,.29,1.309,.22,'grey')
  if j%5==0:box(k*13.92,-(268+j*1.33),.39,4.05,.023,.01,'grey')
 for j in range(5):
  y=-(49+j*7.5)
  for side in [-.72,.72]:box(k*370,y+side,0,523,.12,.39,'steel')
  for i in range(240):box(k*(108+i*1.14),y,0,.22,2.9,.24,'wood')
 box(k*58.2,-62,0,17,230,.28,'road')
 for i in range(18):
  x=17+4*i
  y=-232+min(53,x-17)*39/53
  box(k*x,y+.37,.14,.22,.22,1.02,'grey')
  if i<17:
   z=-232+min(53,x+4-17)*39/53
   for h in [.61,1.03]:beam((k*x,y+.37,h),(k*(x+4),z+.37,h),.061,'grey')
 for i in range(11):
  x=k*(76+i*4.4)
  barY=-77
  box(x,barY,0,.22,.22,1.17,'iron')
  beam((x,barY,1.03),(x+k*4.4,barY,1.03),.043,'iron')
 # Rows of railway sheds, ticket hall canopies and short platform fences
 for j in range(8):
  x=k*(138+10*j)
  box(x,-55,.14,.27,.27,4.1,'iron')
  box(x,-55,4.27,10,7,.14,'tile')
 for i in range(4):
  x=k*(82+i*18)
  box(x,22,0,14,13,5,'brick')
  deck(x,22,5,15,14,3.25,'tile',5)
 for j in range(16):
  x=k*(15+j*5.5)
  y=25+min(j,9)*4.5
  box(x,y,0,5,9,6,'brick')
  deck(x,y,6,5.55,10,1.9,'tile',2)
 for j in range(6):
  box(k*(26+j*12),150,0,11.5,10,6.8,'brick')
  deck(k*(26+j*12),150,6.8,12,11,2.6,'tile',4)
 for i in range(31):
  z=262+i*25;x=k*12.52
  cyl(x,-z,0,.104,8.44,'wood')
  cyl(x,-z,0,.17,1.4,'iron')
  for h in [7.38,8.07]:
   box(x,-z,h,2.5,.16,.117,'old')
   for j in [-1.03,-.58,.58,1.03]:
    cyl(x+j,-z,h,.079,.26,'ivory',8)
    if i:beam((x+j,-z,h+.19),(x+j,-z+25,h+.19),.013,'iron',4)
  beam((x,-z,7.34),(k*2.05,-z,6.93),.026,'iron',5)
  if i%2==0:
   beam((x,-z,6.56),(x-k*1.1,-z,6.99),.043,'iron')
   cyl(x-k*1.1,-z,6.62,.33,.16,'jade',16,.072)
   ball(x-k*1.1,-z,6.55,.126,.126,.14,'ivory')
 for (x,z,m),(u,v,n) in zip(tracks,tracks[1:]):
  a=atan2(u-x,z-v)
  for t in [-.72,.72]:
   box(k*((x+u)/2+t*cos(a)),-(z+v)/2-t*sin(a),.29,.109,n-m+.043,.089,'steel',-k*a)
  beam((k*x,-z,6.94),(k*u,-v,6.94),.018,'iron',5)
 for y in range(-150,41,27):
  cyl(k*65,y,.1,.13,7.78,'iron')
  beam((k*65,y,7.4),(k*56,y,6.96),.061,'iron')
flush('街道与河岸')
# Broadleaf forms are linked to keep thousands of shrubs inexpensive.
for i in range(4):
 cyl(0,0,0,.23,5.45,'wood',8,.11)
 for j in range(17):
  a=j*2.39;r=rng.uniform(.2,2.45);x=r*cos(a);y=r*sin(a);h=rng.uniform(4.8,8.8)-r*.22
  beam((0,0,2.45),(x,y,h),.092,'old',6,.024)
  ball(x,y,h,1.25,1.22,1.32,rng.choice(['leaf','455c37','647541','384f30']),11,7)
  for q in range(128):
   theta=q*2.4;zz=2*(q+.5)/128-1;rr=sqrt(1-zz*zz)*(1.3+.21*sin(theta*4))
   uu=x+rr*cos(theta);vv=y+rr*sin(theta);ww=h+zz*1.43
   for g in range(4):
    u=uu+.24*cos(g*1.55);v=vv+.21*sin(g*1.55)
    emit([(u-.14,v,ww),(u,v-.19,ww+.16),(u+.12,v+.04,ww+.09),(u+.06,v+.17,ww-.13)],[(0,1,2),(0,2,3)],['leaf','546a39','73834f','465931'][q%4])
  for k in range(19):ball(x+rng.uniform(-1.46,1.46),y+rng.uniform(-1.3,1.3),h+rng.uniform(-1.55,1.6),.45,.46,.52,rng.choice(['leaf','455c37','65793e','35462d']),6,4)
 tree=flush('榆树'+str(i));tree.hide_render=True;tree.hide_set(True);library['Tree'+str(i)]=tree
def plant(x,y,f=1):
 size=rng.uniform(.62,1.5)*f
 place('Tree'+str(rng.randrange(4)),x,y,0,rng.random()*6,env,(size,size,size))
for i in range(810):
 k=rng.choice([-1,1]);x=rng.uniform(85,630)
 plant(k*x,rng.choice([rng.uniform(12,210),rng.uniform(-455,-285)]))
for k in [-1,1]:
 for i in range(24):
  plant(k*rng.uniform(38,82),-283-i*14,1.17)
 for x in [72,86,98,123,240,261,279,302,315,350]:
  plant(k*x,-136+rng.uniform(-6,6))
 for i in range(18):plant(k*(74+i*14.5),-25)
 for i in range(4):plant(k*(20+i*7),-32,.74)
# Distant roofs use lower detail. Central open ground follows the T-shaped square.
for j in range(57):
 for i in range(-43,44):
  x=i*25+rng.uniform(-3,3);y=303+j*17+rng.uniform(-2,2)
  if abs(x)<115 and y<824 or (y>855 and abs(x)<430):continue
  if rng.random()<.15 or j%12==4:continue
  h=rng.uniform(3.7,6.9)
  box(x,y,0,21,10,h,'plaster')
  deck(x,y,h,22,11,3,rng.choice(['tile','grey','brick2']),4.6)
  if rng.random()<.24:plant(x-6,y+6)
for k in [-1,1]:
 for j in range(10):
  for i in range(8):
   x=k*(23+i*9)
   if j>4 and i not in (5,6):continue
   y=84+20*j
   box(x,y,0,8,13,6,'brick');deck(x,y,6,8.7,14,3,'tile',3)
 for i in range(36):plant(k*rng.uniform(21,90),rng.uniform(147,300))
 # Palace walls and a distant skyline at the end of the axis
 box(k*120,881,0,193,7,8,'rouge')
 box(k*120,881,8,193,9,.75,'ochre')
box(0,881,0,84,28,13,'red')
box(0,881,13,66,22,12,'rouge')
deck(0,881,22,78,33,8,'ochre',12)
for j in range(7):
 box((j-3)*5.56,205,0,5.6,9,6,'red')
deck(0,205,5.9,43,11,3.5,'ochre',4.7)
# Distant vegetation behind the wall, shade under the station awnings
for j in range(7):
 x=-118-j*16
 box(x,-91,0,15.8,14,7.1,'brick')
 deck(x,-91,7.1,16,15,3.1,'tile',6)
 for i in range(4):
  box(x+(i-1.5)*3.6,-98,.45,2,1,4,'wood')
for j in range(12):
 x=-123-j*13.1
 plant(x,-109)
for j in range(17):
 plant(rng.choice([-1,1])*rng.uniform(77,95),rng.uniform(52,147))
flush('远景屋脊')
