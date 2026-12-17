import sys,os,json,struct
from pathlib import Path
HERE=Path(__file__).resolve().parent
OUT=HERE.parents[1]/'films/walls-1951'
SRC=HERE.parent/'beijing'
sys.path.insert(0,str(SRC))
from kit import *
HERE=Path(__file__).resolve().parent
from math import *
from random import Random
import numpy as np
from camera import shots,pose,lerp
import mathutils
rng=Random(195107)
work=OUT/'artifacts'
s.name='Models'
def read(file,names):
 with bpy.data.libraries.load(str(file)) as (a,b):
  b.objects=[n for n in a.objects if n in names]
 for ob in b.objects:
  if ob is None:continue
  assets[ob.name]=ob;ob.use_fake_user=True
read(ARCH/'Beijing.blend',{'Shop0','Shop3','Shop5','Shop1','Platform','Arrow','Timber','Bridge','Station','Paifang','Inscription','Yard0','Yard1','Yard2','Tram','Bicycle','Wheel','Person0','Person1','Person2','Shoe','Hand',*['Limb'+str(i) for i in range(10)]})
read(ARCH/'CityModules.blend',{'Hall5','Hall3','BarbicanNorth','SmallGate','OuterLookout','Lookout','YardFar','YardMid0','YardMid1','YardMid2','StoreFar'})
def spin(i,a,x=0,y=0,z=0):
 for j in range(i,len(verts)):
  u,v,w=verts[j];verts[j]=(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z+w)
def merlons(x,y,z,length,n):
 for k in range(n):
  u=x+length*((k+.5)/n-.5);l=length/n*.71
  box(u,y,z,l,.65,.53,'brick')
  for side in [-1,1]:box(u+side*l*.32,y,z+.52,l*.34,.66,.47,'brick2')
  box(u,y,z+.99,l+.04,.73,.11,'grey')
  box(u,y,z+1.09,l+.085,.79,.065,'stone')
def elbow(z,H):
 # The middle hip mitres at x = -y. Vertical tiles run from eave to ridge.
 def roofpt(u,t,side):
  q=10*(1-t);y=-9.5+side*q
  left=-19.9+t*6.7; right=-y
  x=left+(right-left)*u
  corner=max(0.,1.-min(u,1-u)*5.1)
  return (x,y,z+H*(.53*t+.47*t*t+.19*corner**2*(1-t)**3))
 levels=[0,.06,.22,.42,.64,.83,1]
 for side in (-1,1):
  count=(156 if side<0 else 84) if HIGH else 22
  for i in range(count):
   u=i/count;v=(i+1)/count
   for j,(p,q) in enumerate(zip(levels,levels[1:])):
    a,b,c,d=roofpt(u,p,side),roofpt(v,p,side),roofpt(v,q,side),roofpt(u,q,side)
    emit([a,b,c,d],[(0,1,2,3)],'tile' if j else 'rim')
    if HIGH:beam(a,d,.067,'tile' if j else 'rim',6)
    if not j:
     beam(a,b,.13,'rim',8)
     if HIGH:beam((a[0],a[1],a[2]-.21),tuple(k if l<2 else k-.39 for l,k in enumerate(roofpt(u,.46,side))),.071,'old',6)
    if i==0 or i==count-1:
     beam(b if i else a,c if i else d,.17,'rim',8)
   a,b=roofpt(u,0,side),roofpt(v,0,side)
   emit([a,b,(-6,-9.5,z+.06)],[(0,1,2)],'wood')
 steps=39 if HIGH else 8
 for j in range(steps*2):
  def pt(t,v):
   y=roofpt(0,t,-1)
   return y[0],-9.5+(1-t)*v*10,z+H*(.53*t+.47*t*t+.19*abs(v)**5*(1-t)**3)
  u=j/steps-1;v=u+1/steps
  for k,(a,b) in enumerate(zip(levels,levels[1:])):
   emit([pt(a,u),pt(a,v),pt(b,v),pt(b,u)],[(0,1,2,3)],'tile' if k else 'rim')
   if HIGH:beam(pt(a,u),pt(b,u),.064,'tile' if k else 'rim',6)
   if k==0:beam(pt(a,u),pt(a,v),.12,'rim')
 box(-1.83,-9.5,z+H-.18,23.1,.48,.44,'rim')
 for x in (-13.2,9.5):ball(x,-9.5,z+H+.35,.32,.32,.48,'rim')
def reflect(j):
 for k in range(j,len(verts)):
  x,y,z=verts[k];verts[k]=(-y,-x,z)

def tower():
 # Outside faces meet at (17.5,-17.5). The two 16-m wings share a square elbow.
 deck(0,0,-.3,45,45,12.3,'brick',1.78)
 box(0,0,11.86,41.7,41.7,.32,'grey')
 for a in (0,pi/2):
  j=len(verts)
  box(0,-20.28,12,41,.81,.80,'brick')
  merlons(0,-20.28,12.78,41,19)
  box(0,-9.5,12.14,35,16,12.31,'brick')
  # Four recessed rows on the long face and return.
  for k in range(4):
   height=13.02+k*2.56+(.87 if k==3 else 0)
   for i in range(14):
    x=(i-6.5)*2.31
    box(x,-17.531,height,.88,.093,1.15,'hollow')
    box(x,-17.60,height-.092,1.03,.27,.108,'grey')
    for side in [-1,1]:box(x+side*.46,-17.6,height,.078,.21,1.21,'brick2')
    box(x,-17.61,height+1.124,1.01,.21,.096,'brick2')
   for i in range(4):
    y=(i-1.5)*2.52-9.5
    box(-17.543,y,height,.11,.91,1.12,'hollow');box(-17.62,y,height-.11,.25,1.03,.11,'grey')
  for h in [20.76,23.85]:
   box(0,-9.5,h-.29,35.8,16.86,.46,'jade')
   box(0,-9.5,h-.20,36,16.98,.085,'teal')
   for i in range(-18,19,1 if HIGH else 3):bracket(i*.94,-17.77,h-.28,.78)
   for i in range(0,17,1 if HIGH else 3):bracket(-17.61,-17+i*.92,h-.28,.78)
   elbow(h+.27,2.83 if h<21 else 4.05)
  for sign in [-1,1]:
   for i in range(5):
    t=i*.048; x=sign*(19.84-t*6.98)
    ball(x,-19.42+t*9.88,24.78+t*.79,.14,.12,.23,'rim',7,4)
  if a:reflect(j)
 # Two short buildings inside the corner
 for a in (0,-pi/2):
  j=len(verts)
  box(-9.6,2.59,12,15.8,8.6,10,'brick')
  roof(-9.6,2.7,21.93,18.6,12.6,3.54,.56)
  box(-9.7,7,12.20,3,.26,4.1,'rouge')
  for i in range(3):
   box(-9.7+(i-1)*3.88,6.97,17.3,1.83,.32,2.3,'hollow')
   for k in range(-3,4):box(-9.7+(i-1)*3.88+k*.25,7.18,17.26,.073,.16,2.41,'red')
  if a:reflect(j)
 flush('Corner')
def walls():
 # Variable mottling, individual caps, paving joints, dressed stone plinth and patches of grass.
 for j in range(4):
  length=20
  emit([(u,v,z) for z,d in [(-.24,10.42),(12,8.12)] for u,v in [(-10,-d),(10,-d),(10,d),(-10,d)]],
    [(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],'brick')
  box(0,0,0,20,20.83,.86,'grey')
  box(0,0,.86,20,20.58,.17,'stone')
  for side in [-1,1]:
   box(0,side*7.94,11.89,20,.79,.22,'grey')
   box(0,side*7.65,12,20,.74,.88,'brick')
   box(0,side*7.65,12.85,20,.81,.13,'grey')
  merlons(0,-7.65,12.86,20,9)
  box(0,0,11.98,20,14.62,.09,'grey')
  for i in range(4):
   box(i*5-7.5,-8.4,11.80,.41,.86,.18,'grey')
  for i in range(20):
   x=rng.uniform(-10,10);y=rng.choice([-1,1])*rng.uniform(6.87,7.28)
   plants(x,y,12.08,rng.random()*.64+.09)
  for i in range(11):
   x=rng.uniform(-9,9);h=rng.uniform(1.29,11.42);y=-(10.42-(h+.24)*2.3/12.24)
   plants(x,y-.04,h,rng.uniform(.15,.40))
  flush('Curtain'+str(j))
 deck(0,0,-.13,15.7,11,12.22,'brick',1.1)
 box(0,0,12,13.9,9.1,.26,'grey')
 box(0,-4.2,12.09,13.93,.68,.85,'brick')
 merlons(0,-4.2,12.92,13.9,6)
 for sign in [-1,1]:
  box(6.54*sign,0,12, .7,8,1.51,'brick')
  for j in range(4):box(6.54*sign,-3.35+2*j,13.47,.74,1.25,.57,'grey')
 flush('Bastion')
def plants(x,y,z,r):
 for i in range(12):
  a=i*2.4;l=r*rng.uniform(.45,1)
  dx=l*cos(a);dy=l*sin(a)
  emit([(x-.012,y,z),(x+.012,y,z),(x+dx*.5,y+dy*.5,z+l*.75),(x+dx*.13,y+dy*.13,z+l*.51)],[(0,1,2),(2,3,0)],rng.choice(['leaf','83784b','5b662d','404a25']))
def tree(i):
 # Recursive boughs plus irregular sprays. Leaf vertices are wind-displaced during film rendering.
 def grow(p,q,r,level):
  beam(p,q,r,'old',7,r*.59)
  if level==0:
   for j in range(15):
    center=q+Vector((rng.uniform(-.78,.78),rng.uniform(-.82,.82),rng.uniform(-.6,.96)))
    color=rng.choice(['leaf','395228','667739','7e873d','415e39'])
    for k in range(28):
     a=2.4*k;u=center+Vector((.46*cos(a),.57*sin(a),rng.uniform(-.63,.55)))
     sz=rng.uniform(.087,.258)
     emit([tuple(u+Vector(((dx*cos(a)-dy*sin(a))*sz,(dx*sin(a)+dy*cos(a))*sz,dz*sz))) for dx,dy,dz in [(-1.,.22,-.14),(.2,-.76,.8),(.8,-.25,-.2),(-.3,.77,.23),(.04,.05,-.7)]],[(0,1,2),(0,2,3),(0,4,1),(3,4,2)],color)
   return
  for k in range(4 if level==3 else 3):
   a=k*2.09+rng.random()*3
   l=rng.uniform(.4,1.27)*(1+.47*level)
   start=p.lerp(q,rng.uniform(.48,.99))
   grow(start,start+Vector((cos(a)*l,sin(a)*l,level*rng.uniform(.59,1.5))),r*.61,level-1)
 grow(Vector((0,0,-.2)),Vector((.16,.08,4.48)),.233,3)
 flush('Elm'+str(i))
def common():
 box(0,0,0,1,1,1,'dust');flush('Field')
 box(0,0,0,1,1,1,'road');flush('Road')
 box(0,0,0,1,1,1,'brick');flush('Stone')
 box(0,0,0,1,1,1,'leaf');flush('Park')
 box(0,0,0,1,1,1,'water');flush('Water')
 deck(0,0,0,18,9,4,'plaster',.07);deck(0,0,4,18.8,9.85,3.14,'tile',4.58)
 box(0,0,6.9,11,.42,.42,'tile')
 flush('Roof')
 for j in range(5):
  ball(rng.uniform(-1.8,1.8),rng.uniform(-2,2),5+rng.random()*3,2.14,2.04,2.66,'leaf',6,4)
 cyl(0,0,0,.21,5,'old',5);flush('Grove')
 for j in range(25):plants(rng.uniform(-2,2),rng.uniform(-2,2),0,rng.uniform(.21,.89))
 flush('Weeds')
 for sign in [-1,1]:
  box(0,sign*.72,.17,20,.089,.17,'steel')
 box(0,0,-.02,20,3.8,.16,'grey')
 for i in range(25):box(-9.6+i*.8,0,.124,.216,2.94,.078,'old')
 flush('Track')
 cyl(0,0,0,.136,7.84,'old',8,.086)
 for z in [6.45,7.16]:
  box(0,0,z,.17,2.7,.11,'wood')
  for y in [-1.16,-.56,.56,1.16]:
   cyl(0,y,z,.092,.24,'lime',7)
   for i in range(6):
    a=i/6;b=(i+1)/6
    beam((a*32,y,z+.18-1.38*a*(1-a)),(b*32,y,z+.18-1.38*b*(1-b)),.014,'iron',4)
 flush('Telegraph')
 # Small rotating flock in distant sky
 for k in [-1,1]:
  emit([(0,-.19,0),(k*.27,-.09,.094),(k*.51,-.17,.15),(k*.24,.08,.145),(0,.16,0)],[(0,1,3),(1,2,3),(0,3,4)],'242522')
 flush('Swift')
tower();walls();common()
for i in range(3):tree(i)
for i,(w,d,h,g,r) in enumerate([(39.9,26.4,11.7,5.65,6.5),(43.45,28.55,10.2,6,5.6),(40.9,28.6,10.75,5.4,6.7),(28.3,13.7,8.3,5.1,5.7),(19.5,9.7,7.85,5.2,6.2),(16,6,11.4,5.6,6.2)]):
 base(w,d,h,g,r);flush('Foot'+str(i))
def innerGate(before):
 # five bays, recessed enclosure behind colonnade. The first and second storeys open onto galleries.
 for storey,(z,height,w,d) in enumerate([(.16,7.25,31.5,15.3),(8.32,6.04,28.6,14.1)]):
  brick='brick2' if before else 'rouge'
  box(0,0,z-.15,w+1,d+.94,.36,'grey')
  box(0,0,z+.18,w-4.4,d-4.27,height-.25,brick)
  step=w/5
  for side in [-1,1]:
   for i in range(6):
    x=step*(i-2.5);y=side*d/2
    cyl(x,y,z+.21,.338,height,'rouge',16,.31)
    cyl(x,y,z+.18,.48,.37,'grey')
    for k in range(3):
     cyl(x,y,z+height-1.54+k*.27,.372,.066,'ochre')
    if i==5:continue
    # Recessed shutters, transoms, muntins and the main tie beam
    xm=x+step*.5;facing=side*(d/2-2.03)
    box(xm,facing,z+.25,4.39,.27,height-1.52,'lacquer')
    for j in range(6):
     u=xm+(j-2.5)*.704
     box(u,facing+side*.167,z+.31,.655,.09,height-1.74,'rouge')
     box(u,facing+side*.232,z+1.88,.57,.07,height-3.62,'hollow')
     for m in range(3 if HIGH else 0):box(u+.14*(m-1),facing+side*.29,z+1.87,.038,.039,height-3.59,'wood')
     for a in [.57,1.69,height-1.79]:box(u,facing+side*.26,z+a,.62,.113,.073,'wood')
    box(xm,y,z+height-1.56,step,.63,.72,'jade')
    for level in [-1.55,-1.46,-.96,-.87]:box(xm,y,z+height+level,step,.693,.042,'ochre')
    for j in range(13 if HIGH else 0):
     u=xm+(j-6)*step/14
     box(u,y,z+height-1.34,.237,.708,.24,'azure')
     ball(u,y+side*.356,z+height-1.212,.105,.033,.084,'gold',7,4)
    for n in range(4):bracket(x+n*step/4,y,z+height-.74,1.09)
   for j in [-1,1]:
    u=side*w/2
    y=j*d/6
    cyl(u,y,z+.18,.319,height,'rouge')
    cyl(u,y,z+.18,.42,.39,'grey')
    box(side*(w*.5-2.16),y,z+.36,.34,3.41,height-1.78,'lacquer')
   if storey and not before:rail(0,side*(d/2+.21),z+.11,w,'rouge',20)
   box(side*w/2,0,z+height-1.32,.75,d,.7,'jade')
  box(0,0,z+height-.19,w+1.34,d+1.19,.26,'jade')
  if not storey:
   # Perimeter-only pitched skirt. Its centre is left open for the next storey.
   for j,a in enumerate([0,pi,pi/2,-pi/2]):
    L,W=(35.5,19.6) if j<2 else (19.6,35.5)
    first=len(verts)
    steps=58 if HIGH else 10
    for i in range(2*steps):
     def pt(i,t):
      u=i/steps-1
      return (u*(L/2-1.78*t),-W/2+1.78*t,6.45+.88*t+.54*abs(u)**7*(1-t))
     emit([pt(i,0),pt(i+1,0),pt(i+1,1),pt(i,1)],[(0,1,2,3)],'tile')
     if HIGH:beam(pt(i,0),pt(i,1),.069,'tile',6)
     beam(pt(i,0),pt(i+1,0),.127,'rim')
     a1=pt(i,0)
     if HIGH:beam((a1[0],a1[1],a1[2]-.159),(a1[0]*.90,a1[1]+2.64,a1[2]-.25),.09,'old',6)
    spin(first,a)
   box(0,0,7.28,w+.45,d+.5,.94,'brick')
  else:
   roof(0,0,14.22,34.38,18.1,3.18,.74)
   box(0,0,14.25,26.3,11,2.83,'rouge')
   box(0,0,16.43,28.5,11.89,.37,'jade')
   roof(0,0,16.91,31.94,16.25,4.37,.67)
   for k in [-1,1]:
    for j in [-1,1]:
     for m in range(6):
      ball(k*(15.9-m*.138),j*(8.06-m*.207),17.83+m*.026,.109,.11,.21,'rim',8,4)
 flush('EastHall' if before else 'OldHall')
innerGate(False);innerGate(True)

for i in range(2):
 sgn=(-1)**i
 box(0,0,0,.17,.19,1.45,'old')
 for j in range(12):
  beam((sgn*j*.39,0,1.14+j*.47),(sgn*(j+1)*.39,0,1.14+(j+1)*.47),.085,'lime' if j%2==0 else 'iron',6)
 flush('Barrier'+str(i))
for i in range(2):
 for j in range(19):
  box(j*.26,0,0,.12,.12,1+(.15 if j%6==0 else 0),'lime' if i else 'wood')
 for z in [.3,.78]:box(2.34,0,z,4.84,.16,.12,'lime' if i else 'wood')
 flush('Fence'+str(i))
for i in range(3):
 c=['indigo','sand','grey'][i];m=['old','brick2','indigo'][i]
 cyl(0,0,.83,.186,.55,c,10,.163)
 ball(0,0,1.4,.188,.136,.097,c)
 cyl(0,0,1.44,.063,.12,'skin')
 ball(0,.011,1.59,.108,.106,.143,'skin')
 ball(0,-.022,1.64,.114,.104,.119,'ink')
 if i==1:cyl(0,0,1.69,.235,.126,'ochre',16,.1)
 for sign in [-1,1]:
  x=sign*.094
  beam((x,0,.89),(x,0,.415),.091,m,8,.078)
  beam((x,0,.415),(x,0,.071),.071,m,8,.06)
  ball(x,.042,.048,.067,.136,.051,'rubber')
  beam((sign*.17,0,1.375),(sign*.226,0,.983),.066,c,8,.055)
  beam((sign*.226,0,.983),(sign*.232,.06,.777),.051,'skin',8,.039)
 flush('Citizen'+str(i))
for i in range(2):
 # Stair/ramp running out horizontally from the platform
 for j in range(61):
  x=(j+.5)*.89
  box(x,0,0,.895,5.6,(61-j)*.19,'brick')
  box(x,0,11.58-j*.19,.91,5.65,.16,'grey')
  box(x,2.56,11.65-j*.19,.91,.42,.94,'brick')
  box(x,2.56,12.56-j*.19,.94,.53,.12,'grey')
 if i:spin(0,pi)
 flush('Ramp'+str(i))
def writeMesh(f,name,ob):
 mesh=ob.data;mesh.calc_loop_triangles()
 n=len(mesh.vertices);p=np.empty(n*3,dtype=np.float32)
 mesh.vertices.foreach_get('co',p)
 p=p.reshape((-1,3));L=len(mesh.loop_triangles)
 idx=np.empty(L*3,dtype=np.int32);mesh.loop_triangles.foreach_get('vertices',idx)
 mf=np.empty(L,dtype=np.int32);mesh.loop_triangles.foreach_get('material_index',mf)
 color=[]
 for m in mesh.materials:
  cname=m.name.split('.')[0]
  rgb=[int(round(255*max(.001,min(1,a))**(1/2.2))) for a in m.diffuse_color[:3]]
  typ=0
  if cname in ('brick','brick2'):typ=1
  if cname in ('tile','rim'):typ=2
  if cname in ('wood','old','rouge','red','lacquer'):typ=3
  if name in ['Field','Road']:typ=4
  if name.startswith(('Elm','Grove','Weeds','Curtain')) and (cname=='leaf' or len(cname)==6 and cname not in palette):typ=5
  if name=='Water':typ=6
  if name=='Swift':typ=7
  if name.startswith('Citizen'):typ=8
  if name=='Park':typ=9
  if cname in ('iron','steel'):typ=10
  if cname in ('grey','stone','lime') and typ==0:typ=11
  color.append(rgb[0]|rgb[1]<<8|rgb[2]<<16|typ<<24)
 data=np.empty((L*3,4),np.float32)
 data[:,:3]=p[idx]
 data[:,3].view(np.uint32)[:]=np.repeat(np.asarray(color,dtype=np.uint32)[mf],3)
 lo,hi=p.min(axis=0),p.max(axis=0)
 f.write(struct.pack('<40sI6f',name.encode(),3*L,*lo,*hi))
 data.tofile(f)
def libraryFile():
 with (work/'mesh.bin').open('wb') as f:
  f.write(struct.pack('<I',len(assets)))
  for k,ob in assets.items():writeMesh(f,k,ob)
 for k,ob in assets.items():ob.use_fake_user=True
 print('Registered',len(assets),'assets',flush=True)
box(0,0,0,2.5,2.4,2.4,'plaster')
deck(0,0,2.34,3.01,2.94,1.41,'tile',1.27)
box(0,-1.21,1,.9,.1,.89,'glass')
box(-1.26,0,.12,.1,1.12,1.9,'wood')
flush('Booth')
box(0,0,0,3.31,.18,1.17,'stone')
for z in [0,1.13]:box(0,0,z,3.31,.24,.06,'grey')
flush('Board')
