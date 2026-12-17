from kit import *
font=bpy.data.fonts.load('/System/Library/Fonts/Hiragino Sans GB.ttc')
def script(txt,x,y,z,w,h,c='gold',a=0):
 cu=bpy.data.curves.new('题字','FONT')
 cu.font=font;cu.body=txt;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=1;cu.resolution_u=4 if HIGH else 2;cu.extrude=.016
 ob=bpy.data.objects.new('题字',cu);s.collection.objects.link(ob)
 bpy.context.view_layer.update()
 tmp=ob.to_mesh()
 vs=[v.co for v in tmp.vertices]
 if not vs or (len(txt)>1 and (max(v.x for v in vs)-min(v.x for v in vs))<.68*len(txt)):raise ValueError("Missing glyph: "+txt)
 if vs:
  lo,hi=[f(v[0] for v in vs) for f in (min,max)]
  bot,up=[f(v[1] for v in vs) for f in (min,max)]
  verts2=[]
  for v in vs:
   dx=(v.x-(lo+hi)*.5)*w/(hi-lo);dy=-v.z*h
   verts2.append((x+dx*cos(a)-dy*sin(a),y+dx*sin(a)+dy*cos(a),z+(v.y-(bot+up)*.5)*h/(up-bot)))
  emit(verts2,[tuple(f.vertices) for f in tmp.polygons],c)
 ob.to_mesh_clear();bpy.data.objects.remove(ob,do_unlink=True);bpy.data.curves.remove(cu)
script('橋陽正',0,-.447,10.86,2.47,.92);flush('Inscription')
def bridge():
 # Bridge deck, masonry fascia and cast concrete coping. Center line at 244.2 m.
 box(0,0,-.34,32,38,.67,'road')
 for side in [-1,1]:
  x=side*15.66
  box(side*15.2,0,.33,1.45,38,.15,'stone')
  for k in range(13):
   y=(k-6)*2
   box(x,y,.43,.26,1.85,1.13,'stone')
   box(x,y,1.54,.36,1.89,.15,'lime')
   for sign in [-1,1]:box(x+sign*.133,y,.74,.034,1.39,.62,'grey')
  for k in range(14):
   y=(k-6.5)*2
   box(x,y,.42,.38,.38,1.35,'lime')
   box(x,y,1.77,.48,.48,.12,'stone')
   cyl(x,y,1.89,.23,.153,'stone',8,.09)
  for sign in [-1,1]:
   y=sign*13.55
   box(x,y,.38,.76,.76,1.52,'grey')
   box(x,y,1.89,.85,.85,.13,'stone')
   cyl(x,y,2,.12,4.8,'iron',10,.066)
   for xx in [-.5,.5]:
    beam((x,y,6.25),(x+xx,y,6.72),.047,'iron')
    ball(x+xx,y,6.92,.185,.185,.244,'ivory')
  box(x,0,-.92,.54,30,.78,'grey')
  for j in [-1,0,1]:
   for i in range(18):
    a=i*pi/18;b=(i+1)*pi/18
    def v(t,h):return (x+side*.275,j*7+2.7*cos(t),h)
    emit([v(a,-3.8+2.7*sin(a)),v(b,-3.8+2.7*sin(b)),v(b,-.83),v(a,-.83)],[(0,1,2,3)],'brick')
    beam(v(a,-3.8+2.7*sin(a)),v(b,-3.8+2.7*sin(b)),.18,'grey')
  for k in [-1.5,-.5,.5,1.5]:box(x,k*7,-5,1.1,1.7,4.12,'brick')
 flush('Bridge')
bridge()
def shop(i):
 # 12 m module, its street edge is Y=0
 h=[8.5,5.1,9.9,7.85,11.5,6.85][i];c=['plaster','brick2','lime','brick','ivory','wood'][i]
 trim=['lacquer','jade','old','wood','iron','rouge'][i]
 box(0,6,0,11.93,11.85,h,c)
 box(0,.1,.08,12,.83,.53,'grey')
 for x in [-5.72,5.72]:
  box(x,0,.4,.46,.49,h-.19,c)
  box(x,0,.4,.61,.59,1.17,'grey')
  box(x,0,h-.42,.62,.64,.27,'stone')
 for z in [h-.6,h-.24,h+.06]:box(0,0,z,12.04,.6+(z-h)*.35,.15,trim if i==1 else 'stone')
 roof(0,6,h,12.23,12.42,2.42,.95,'tile','tile',False)
 if i in (0,2,3,4):
  if i in (0,3):
   for j in range(-19,20):
    x=j*.3;y=1.55*(.5+.5*cos(x*.8))**1.25
    box(x,.04,h+.1,.305,.33,y+.32,c);box(x,.04,h+y+.36,.31,.52,.135,'stone')
  for j in range(4):
   x=(j-1.5)*2.68
   for floor in range(2 if i==4 else 1):
    z=5.05+floor*2.85
    box(x,0,z,1.94,.3,2.12,trim)
    box(x,-.161,z+.1,1.68,.06,1.92,'glass')
    for t in [-.56,0,.56]:box(x+t,-.24,z,.049,.13,2.10,'wood')
    for k in [0,1.48,2.05]:box(x,-.21,z+k,1.79,.12,.073,'wood')
    box(x,-.23,z-.12,2.11,.43,.15,'stone')
    if i==2:arch(x,-.23,z+1.4,1.06,.18,.3,'stone',2.03,12)
 elif i==5:
  box(0,0,4.7,10.6,.41,1.67,'glass')
  for j in range(-15,16):box(j*.34,-.23,4.7,.072,.16,1.69,'wood')
  rail(0,-.93,4.7,11,'wood',16)
  box(0,-.39,4.54,11.8,1.35,.23,'old')
 if i in [1,5]:roof(0,-.15,h+.48,12.4,3.7,1.17,.81,'tile','rim')
 for j in range(-3,4):
  x=j*1.51
  box(x,-.13,.5,1.53,.36,3,trim)
  if j==0:
   box(0,-.321,.47,1.44,.08,2.93,'hollow')
   for n in range(2):box(0,-.7-n*.36,.335,1.89,.39,.24-.118*n,'stone')
  else:
   box(x,-.36,.59,1.32,.124,.63,'wood')
   box(x,-.34,1.36,1.36,.095,1.87,'glass')
   for t in [-.67,0,.67]:box(x+t,-.45,1.31,.058,.1,2.02,'wood')
   for k in [1.21,2.82,3.29]:box(x,-.44,k,1.52,.11,.089,trim)
   if HIGH:
    for t in range(6):box(x+(t-2.5)*.23,-.42,2.85,.028,.046,.37,'wood')
  box(x,-.32,3.39,1.39,.16,.35,'teal')
 for x in [-5.28,-2.26,2.26,5.28]:
  cyl(x,-.49,.49,.122,3.52,trim)
  cyl(x,-.49,.42,.185,.38,'grey')
  bracket(x,-.55,3.54,.46)
 box(0,-.23,3.88,11.12,.46,.94,trim)
 for z in [3.89,4.76]:box(0,-.51,z,11.16,.095,.061,'gold' if i%2 else 'stone')
 for x in [-5.49,5.49]:box(x,-.51,3.9,.07,.09,.9,'ochre')
 if i not in [1,3]:
  for n in range(8):
   x=(n-3.5)*1.37
   a=-.5;b=-2.45
   shade=['linen','dust','linen','sand','teal','linen'][i]
   emit([(x-.68,a,3.81),(x+.68,a,3.81),(x+.68,b,3.16),(x-.68,b,3.16)],[(0,3,2,1)],shade)
   box(x,b,2.91,1.369,.064,.27,shade)
   beam((x-.67,a,3.76),(x-.67,b,3.1),.021,'iron',5)
   if HIGH:box(x,b-.034,2.98,1.35,.02,.034,trim)
  for x in [-5.44,0,5.44]:beam((x,-.38,2.6),(x,-2.4,3.11),.041,'wood')
 if i in [0,2,3,5]:
  x=-4.38
  box(x,-1.4,h-1.13,.16,3.15,.11,'wood')
  box(x,-2.12,h-4.19,.18,1.19,2.97,trim)
  for side in [-1,1]:
   box(x,-2.12+side*.56,h-4.22,.22,.066,3.02,'ochre')
  for z in [h-4.22,h-1.27]:box(x,-2.12,z,.22,1.31,.08,'gold')
  if i==2:
   for j,t in enumerate('慶林春'):script(t,x+.102,-2.12,h-1.84-.87*j,.7,.72,'gold',pi/2)
   script('春林慶',0,-.51,4.36,4.62,.71,'gold')
 if i==1:
  for x in [-3.9,3.3]:
   beam((x,-.4,4.82),(x,-1.46,4.82),.055,'old')
   ball(x,-1.36,4.25,.32,.32,.43,'red')
   cyl(x,-1.36,3.76,.17,.1,'ochre')
 flush('Shop'+str(i))
for j in range(6):shop(j)
def yard(k):
 # Front at south, 20 x 28 m
 for x in [-9.75,9.75]:box(x,0,0,.41,28,2.6,'brick')
 for x in [-6,6]:
  box(x,-13.8,0,8,.4,2.43,'brick');box(x,-13.8,2.4,8,.65,.21,'tile')
 box(0,-13.77,0,3.9,.4,2.42,'lacquer')
 roof(0,-13.71,2.53,5.1,2.45,.9,.89,'tile','tile',False)
 for x,y,w,d,h in [(0,9.7,17.6,7.6,3.68),(-6.44,-1.5,5,11,3.0),(6.44,-1.5,5,11,3.0),(0,-10.12,16.8,5.65,2.86)]:
  if k==1 and x>0:continue
  box(x,y,0,w,d,h,'brick' if k!=2 else 'plaster')
  box(x,y,0,w+.3,d+.3,.37,'grey')
  if not x:roof(x,y,h,w+.73,d+1.12,d*.295,.96,'tile','tile',False)
  else:
   i0=len(verts)
   roof(0,0,h,d+.6,w+.76,w*.31,.96,'tile','tile',False)
   for j in range(i0,len(verts)):
    u,v,q=verts[j];verts[j]=(x-v,y+u,q)
  if not x:
   for i in range(-2,3):
    u=i*2.94
    box(u,y-d/2,0 if i==0 else 1,1.94,.13,2.53 if i==0 else 1.52,'wood')
    if i:box(u,y-d/2-.08,1.14,1.72,.07,1.27,'glass')
    if HIGH:
     for n in [-1,0,1]:box(u+n*.43,y-d/2-.16,1.1,.061,.06,1.48,'wood')
   box(x,y-d/2-.3,0,w,.92,.35,'stone')
  else:
   for a in [-3,0,3]:box(x+(-1 if x>0 else 1)*w/2,y+a,1,.23,1.66,1.4,'wood')
 box(0,0,0,1.35,24,.08,'grey')
 flush('Yard'+str(k))
for i in range(3):yard(i)
def wallunit():
 for sign in [-1,1]:
  box(0,sign*8.45,0,18,1.1,12,'brick')
  box(0,sign*8.62,0,18,1.15,1.03,'grey')
  box(0,sign*8.4,11.7,18,1.44,.3,'stone')
  box(0,sign*8.39,12,18,.9,.96,'brick')
  box(0,sign*8.39,12.94,18,1,.14,'grey')
 box(0,0,0,18,16,12,'grey')
 for j in range(8):
  u=j*2.25-7.875
  for dx in [-.46,.46]:box(u+dx,-8.39,12.99,.62,.93,.71,'brick2')
  box(u,-8.39,13.69,1.57,1.01,.14,'grey')
  box(u,-8.39,12.94,1.56,.88,.32,'brick')
 flush('Wall')
wallunit()
def station():
 box(0,0,0,132,20,11,'umber')
 for j in range(-14,15):
  x=j*4.46
  box(x,-10.14,.56,3.1,.34,6.84,'glass')
  arch(x,-10.27,6.33,1.57,.32,.52,'lime')
  for k in [-1,1]:box(x+k*1.73,-10.28,.21,.37,.51,6.25,'stone')
  box(x,-10.23,8.85,3,.28,1.27,'glass')
  box(x,-10.34,.4,.11,.18,6.8,'old')
 for h in [.5,8.32,10.52,11.19]:box(0,-.4,h,133,21.34,.29,'stone')
 for i in range(-24,25):
  a=i*pi/48
  x=18*sin(a);h=8*cos(a)
  box(x,-2,0,1.21,24,14+h,'umber')
  box(x,-2,14+h,1.24,24,.52,'lime')
  if abs(i)<21:box(x,-14.52,14,.83,.21,h*.73,'glass')
 for j in [-2,-1,0,1,2]:
  x=j*6
  box(x,-14.76,0,4.24,.32,11,'glass')
  for h in [4,7,10.9]:box(x,-15.03,h,4.57,.33,.16,'stone')
  box(x+2.32,-15.02,.1,.53,.44,11.4,'lime')
 for h in [4.1,11.5,13.92]:box(0,-14.46,h,38,2.1,.35,'lime')
 box(32,-2,0,11,20,26,'umber')
 for j in [-1,1]:box(32+j*5,-12.15,0,.7,.53,26,'stone')
 for h in [11.3,16.9,23.5,26]:box(32,-2,h,11.71,21,.46,'lime')
 beam((32,-12.55,20.3),(32,-12.87,20.3),2.62,'old',36)
 beam((32,-12.87,20.3),(32,-13,20.3),2.35,'ivory',36)
 beam((32,-13.1,20.3),(32,-13.1,21.9),.09,'ink')
 beam((32,-13.1,20.3),(33.21,-13.1,20.1),.09,'ink')
 ball(32,-2,26.5,5.95,7.5,5.4,'jade',20);cyl(32,-2,31.3,1.61,6,'jade',16,0)
 flush('Station')
station()
