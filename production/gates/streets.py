from assets import *
# Blender reads the first face of a collection. Select the Traditional bold face for carving.
def carvingFont():
 data=bytearray(Path('/System/Library/Fonts/Supplemental/Songti.ttc').read_bytes())
 data[12:16]=data[20:24]
 path=work/'stone.ttc'
 path.write_bytes(data)
 return bpy.data.fonts.load(str(path))
font=carvingFont()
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

# Exterior inscription only. A separate frame and relief with a darkened recess.
def plaque(code,txt):
 box(0,0,0,3.47,.25,1.42,'grey')
 box(0,-.123,.026,3.39,.054,1.35,'stone')
 for x in [-1.61,-.538,.538,1.61]:
  box(x,-.16,.052,.048,.068,1.29,'lime')
 for z in [.045,1.309]:box(0,-.15,z,3.37,.089,.061,'lime')
 for j,c in enumerate(txt[::-1]):
  x=(j-1)*1.077
  box(x,-.149,.128,.981,.026,1.088,'cec1a7')
  script(c,x-.014,-.178,.686,.869,.953,'726550')
  script(c,x+.009,-.20,.704,.842,.918,'ece2c9')
 flush('Name_'+code)
names={'chao':'朝陽門','east':'東直門','anding':'安定門','north':'德勝門','west':'西直門','fucheng':'阜成門','corner':'東便門'}
for key,txt in names.items():plaque(key,txt)
bpy.data.fonts.remove(font)
# New feet lack the old unlettered cartouches, especially on the inside.
def plinth(key,w,d,h,g,r):
 start=len(verts);base(w,d,h,g,r,tablet=False)
 # Framed brick recess around the outer arch. Cap bricks are individually set.
 for sign in [-1,1]:
  box(sign*(g*.5+.97),-d/2-.23,.08,.42,.51,h-1.21,'brick2')
  box(sign*(g*.5+.97),-d/2-.29,.04,.56,.58,.96,'grey')
 box(0,-d/2-.32,h-1.24,g+2.48,.74,.21,'brick2')
 for j in range(31):
  box((j-15)*(g+2.42)/31,-d/2-.58,h-1.394,.146,.31,.16,'grey')
 for side in (-1,1):
  for k in range(8):
   x=side*(w/2-.75-1.4*k)
   if abs(x)<g/2+1:continue
   box(x,-d/2-.09,.09,1.38,.38,.41,'grey')
   box(x,-d/2-.09,.51,1.38,.35,.33,'grey')
 flush('Base_'+key)
spec={'chao':(41.5,27,12,5.65,6.42),'east':(39.9,26.4,11.7,5.65,6.50),'anding':(38,25.9,12.6,5.4,6.7),'west':(40.9,28.6,10.75,5.4,6.7),'north':(36,24,12,5.4,6.7),'fucheng':(38,24,12,5.4,6.7)}
for key,args in spec.items():plinth(key,*args)

# Brick gable ends and shallow concave grey pantile courses of street houses.
def gable(w,d,z,h,rich=True,shade='tile'):
 def p(x,t,s):return x,s*d*.5*(1-t),z+h*t*(.72+.28*t)
 for sgn in (-1,1):
  for j in range(4):
   u=j/4;v=u+.25
   emit([p(-w/2,u,sgn),p(w/2,u,sgn),p(w/2,v,sgn),p(-w/2,v,sgn)],[(0,1,2,3)],shade)
   for sx in (-1,1):
    x=sx*(w/2-.15)
    emit([p(x,u,sgn),p(x,v,sgn),(x,sgn*d/2*(1-v),z-.04),(x,sgn*d/2*(1-u),z-.04)],[(0,1,2,3)],'brick')
    beam(p(x,u,sgn),p(x,v,sgn),.123,'grey',6)
   if rich:
    for i in range(1,int(w/.225)):
     x=(i/int(w/.225)-.5)*w
     beam(p(x,u,sgn),p(x,v,sgn),.051,shade,5)
  box(0,sgn*d*.49,z-.135,w,.13,.16,'old')
  for x in [-w/2+.21,w/2-.21]:box(x,0,z+h-.08,.18,.32,.51,'brick2')
 box(0,0,z+h-.08,w+.28,.27,.28,'brick2')
 box(0,0,z+h+.18,w+.36,.32,.065,'grey')

def wing(x,y,w,d,h,a,rich,wood,shade):
 j=len(verts)
 box(0,0,0,w,d,h,'brick')
 box(0,0,.03,w+.24,d+.24,.33,'grey')
 box(0,-d/2-.27,.02,w-.3,.69,.26,'stone')
 box(0,-d/2-.68,.02,1.75,.39,.151,'grey')
 for n in range(3):
  u=(n-1)*w/3;py=-d/2
  width=w/3-.43
  sill=.32 if n==1 else .92
  box(u,py-.01,sill,width,.094,h-sill-.24,wood)
  box(u,py-.067,sill+.28,width-.17,.052,h-sill-.72,'3e4340')
  for sx in (-1,1):
   box(u+sx*width*.48,py-.19,.29,.112,.28,h-.28,wood)
   if rich:box(u+sx*width*.48,py-.26,.28,.2,.33,.24,'grey')
  for z in (sill+.24,h-.95,h-.48):
   box(u,py-.118,z,width,.086,.095,wood)
  if rich:
   for i in range(1,14):
    box(u+width*(i/14-.5),py-.13,sill+.24,.026 if i%3 else .068,.041,h-sill-.73,wood)
   for i in range(1,5):
    box(u,py-.142,sill+.24+(h-sill-.73)*i/5,width,.04,.027,wood)
 if rich:
  for m in range(round(w/.27)):
   box(-w/2+.16+m*.27,-d/2-.13,h-.23,.10,.86,.116,'wood')
 gable(w+.28,d+1.15,h,d*.27,rich,shade)
 spin(j,a,x,y)

def courtyard(i,rich):
 w=21.8;d=30
 wood=['old','lacquer','475452','6a4c38'][i]
 shade=['454749','515352','494d50','424747'][i]
 for sign in [-1,1]:
  box(sign*10.75,0,0,.31,d,2.47,'brick')
  box(sign*10.75,0,2.44,.52,d,.17,'tile')
  box(0,14.79,0,w,.38,2.62,'brick')
  box(0,14.79,2.62,w,.54,.18,'grey')
  wing(sign*7.72,-1,10.45,5.21,2.91+.14*i,sign*-pi/2,rich,wood,shade)
 wing(0,9.9,18.13,7.31,3.64+i*.117,0,rich,wood,shade)
 wing(-2.39,-11.32,13.66,5.1,2.9,pi,rich,wood,shade)
 # South-east gate, screen wall, stone drums, stepped path, garden pots.
 for x,width in [(-2.66,16.48),(9.56,2.68)]:
  box(x,-14.81,0,width,.38,2.82,'brick')
  box(x,-14.81,2.8,width,.64,.17,'tile')
 for sign in [-1,1]:
  box(6.88+sign*.664,-14.63,.2,1.29,.18,2.65,wood)
  box(6.88+sign*1.34,-14.64,.18,.33,.78,2.76,'brick2')
  box(6.88+sign*1.23,-15.21,.1,.33,.67,.48,'stone')
  ball(6.88+sign*.15,-14.75,1.28,.085,.067,.085,'ochre')
 j=len(verts);gable(3.98,2.42,2.93,.77,rich,shade);spin(j,0,6.88,-14.54)
 box(6.88,-14.69,0,3.6,2.14,.21,'grey')
 box(7.34,-9.02,0,5.8,.41,2.58,'brick')
 box(7.34,-9.02,2.58,6.1,.82,.22,'tile')
 box(0,0,.01,2.24,17,.057,'grey')
 box(0,-1,.01,10.78,1.36,.067,'grey')
 for sign in [-1,1]:
  for n in range(3):
   x=sign*(2.34+.69*n);y=4.4
   cyl(x,y,.06,.24,.47,'umber',9,.32)
   ball(x,y,.62,.37,.35,.31,'leaf',6,4)
  box(sign*8.2,12.2,4.55,.61,.71,1.51,'brick2')
  box(sign*8.2,12.2,6,.76,.83,.14,'grey')
 flush(('Fine' if rich else 'Lane')+str(i))
for i in range(4):
 courtyard(i,True);courtyard(i,False)

# One-storey street frontage, removable summer sunshades, handcarts.
for i in range(5):
 wood=['513e2f','48554d','wood','old','663e32'][i]
 h=[3.77,4.12,3.63,4.36,3.41][i]
 box(0,4.35,0,10,8.7,h,'brick')
 box(0,0,0,10,.92,.28,'grey')
 box(0,-.04,.28,9.47,.13,h-.45,wood)
 for j in [-1,0,1]:
  x=j*3.08
  box(x,-.138,.3,2.81,.14,h-1.33,'ink' if j or i%2 else 'hollow')
  if j or i%2:
   for k in range(-4,5):
    box(x+.307*k,-.21,.31,.284,.08,.83,wood)
    box(x+.307*k,-.242,1.12,.035,.063,h-2.23,wood)
   for z in [1.14,2.27,h-1.1]:box(x,-.271,z,2.8,.116,.06,wood)
  for k in (-1,1):box(x+1.495*k,-.24,.28,.125,.26,h-.33,wood)
  for k in range(-5,6):
   box(x+.24*k,-.175,h-.83,.189,.04,.31,'343839')
 for z in [h-.99,h-.44]:box(0,-.32,z,9.57,.12,.073,'a99067')
 gable(10.09,9.58,h,1.98,True)
 if i in (1,2,4):
  shade=['linen','a08d71','b6a687','linen','7b8983'][i]
  for x in (-4.37,4.37):
   cyl(x,-2.66,0,.065,2.77,'old')
   beam((x,-2.66,2.51),(x,-.2,h-.39),.077,wood)
  for j in range(16):
   v=j/16;t=v+1/16
   def edge(s):return -.03-2.69*s,h-.37-(h-2.88)*s-.18*sin(s*pi)
   emit([(x,*edge(q)) for x,q in [(-4.57,v),(4.57,v),(4.57,t),(-4.57,t)]],[(0,1,2,3)],shade)
  box(0,-2.75,2.25,9.17,.04,.28,shade)
  box(0,-2.72,2.49,9.17,.102,.083,wood)
 flush('Frontage'+str(i))
for i in range(2):
 for x in (-1.21,1.21):
  for y in (-.38,.38):box(x,y,0,.098,.096,.71,'old')
 for j in range(9):box(0,.1*(j-4),.7,2.74,.094,.071,'wood')
 for k in range(3):
  x=(k-1)*.87
  if i:
   cyl(x,0,.75,.31,.24,'ochre',14,.36)
   for j in range(24):
    a=j*2.4;r=.28*sqrt(j/24)
    ball(x+r*cos(a),r*sin(a),1.13-.43*r,.063,.068,.066,['a2562a','78813a','c69445'][k],7,4)
  else:
   for j in range(5):
    ball(x,0,.8+.092*j,.41,.37,.075,['linen','indigo','sand'][j%3],8,4)
 flush('Stand'+str(i))
for x in (-.53,.53):
 beam((x,-.71,.55),(x,2.04,.87),.044,'old')
box(0,0,.51,1.12,1.64,.12,'wood')
for j in range(5):
 ball(.26*(j%2-.5),.43*(j%3-1),.73+.21*(j//2),.51,.32,.24,'linen' if j%2 else 'a79775',10,6)
flush('Handcart')
for side in [-1,1]:
 for k in range(2):
  x=side*1.09;y=2.35*(-1)**k
  beam((x-side*.18,y,.47),(x+side*.14,y,.47),.46,'rubber',20)
  beam((x+side*.14,y,.47),(x+side*.157,y,.47),.23,'grey',17)
 box(side*1.18,0,.75,.115,7.13,.22,'grey')
 for k in range(9):
  yy=(k-4)*.762
  box(side*1.197,yy,1.61,.047,.71,.93,'old')
  box(side*1.229,yy,1.66,.03,.633,.831,'glass')
  box(side*1.252,yy,2.18,.05,.71,.053,'grey')
  box(side*1.247,yy,1.42,.057,.72,.04,'steel')
 for y in [-3.59,3.59]:
  box(.55*side,y,1.69,1.05,.066,.88,'glass')
  ball(.87*side,y*1.007,1.07,.12,.09,.12,'ivory')
box(0,0,.53,2.38,7.14,1,'475953')
box(0,0,1.51,2.39,7.13,.83,'linen')
box(0,0,2.34,2.41,7.18,.184,'stone')
box(0,3.61,.715,2.39,.19,.16,'steel')
for j in range(12):box((j-5.5)*.073,3.584,.87,.035,.033,.37,'iron')
flush('Coach')
for j in range(2):
 x=(j*2-1)*.164
 beam((x,0,1.33),(x,.131,1.06),.072,'coat')
 beam((x,.131,1.06),(x*1.55,.32,1.055),.057,'skin')
 beam((x*.59,-.14,.96),(x,.173,.69),.079,'old')
 beam((x,.173,.69),(x,-.04,.223+j*.24),.063,'old')
 ball(x,.04,.215+j*.24,.068,.16,.064,'ink')
beam((0,-.124,.919),(0,.04,1.381),.19,'coat',9,.205)
ball(0,.095,1.56,.118,.125,.157,'skin')
ball(0,.06,1.637,.126,.138,.088,'ink')
flush('Rider')

# Connected rear pavilion, with windows and timber gallery as viewed from the temple.
def archery():
 box(0,0,0,33.6,13.4,14.18,'brick')
 for z in [1.24,4.13,7.02,10.84]:
  for i in range(12):
   x=(i-5.5)*2.583
   box(x,-6.735,z,1.06,.10,1.39,'hollow')
   box(x,-6.81,z-.09,1.21,.31,.12,'grey')
   for k in (-1,1):box(x+.545*k,-6.79,z,.074,.24,1.44,'brick2')
  for sign in [-1,1]:
   for i in range(4):
    y=(i-1.5)*2.61
    box(sign*16.84,y,z,.12,1,1.38,'hollow')
    box(sign*16.91,y,z-.105,.27,1.13,.13,'grey')
 box(0,10.92,0,23.2,9.05,10.59,'brick')
 for k in [-1,0,1]:
  box(k*5.8,15.49,1.12,3.84,.27,4.81,'wood')
  for i in range(6):
   x=k*5.8+(i-2.5)*.585
   box(x,15.644,1.15,.54,.138,4.54,'lacquer')
   box(x,15.74,3.06,.48,.07,2.48,'hollow')
  box(k*5.8,15.54,7.16,3.06,.24,2.21,'hollow')
 for h in [9.66,13.94]:
  for i in range(35):bracket(i*.95-16.15,-6.94,h-.59,.94)
  for k in [-1,1]:
   for i in range(14):bracket(k*16.92,i-6.5,h-.59,.78)
  box(0,0,h-.22,34.18,14,.36,'jade')
  roof(0,0,h,37.22,17.25,3.16 if h<10 else 4.88,.69)
 roof(0,10.7,10.63,26.17,12.34,4.75,.62)
 flush('ArrowHouse')
archery()
# A group of ordinary low halls frames the small temple yard in period photographs.
def shrine():
 for k in (-1,1):
  box(k*14,0,0,.4,15.32,2.35,'brick')
  box(k*8,-7.6,0,12,.38,2.57,'brick')
  box(k*8,-7.6,2.52,12,.64,.17,'tile')
  wing(k*9.51,-1.3,7.12,4.26,2.79,-k*pi/2,True,'old','tile')
 box(0,-7.55,0,3.98,.47,2.82,'wood')
 for k in (-1,1):cyl(k*2,-7.7,0,.172,3.08,'red')
 roof(0,-7.5,2.93,5.88,3.21,1.52,.72)
 wing(0,5.51,12.48,5.7,3.39,0,True,'lacquer','tile')
 flush('Shrine')
shrine()
# Dongbianmen. The main opening has a flat lintel. The arrow tower's arch faces outwards.
for k in [-1,1]:
 box(k*4.6375,0,0,5.625,15,5.8,'brick')
 box(k*4.6375,0,.02,5.625,15.5,.57,'grey')
 box(k*4.6375,0,5.8,5.625,15,.88,'brick')
box(0,0,4.5,3.65,15,1.3,'brick')
for k in [-1,1]:
 box(0,k*7.52,4.42,4.52,.51,.37,'old')
 box(0,k*7.41,5.8,14.9,.57,.86,'brick')
 box(0,k*7.41,6.64,15.04,.8,.15,'grey')
box(0,0,5.8,11.2,5.5,2.97,'brick')
for i in range(4):
 j=len(verts)
 box(0,-(2.78 if i%2==0 else 5.63),5.87,2.25,.16,2.4,'old')
 for k in [-1,1]:box(.49*k,-(2.86 if i%2==0 else 5.71),5.92,.939,.14,2.24,'lacquer')
 spin(j,i*pi/2)
roof(0,0,8.68,12.91,7.41,2.10,.57,'tile','tile')
flush('SmallEast')
base(15.5,6.6,5.8,3.65,4.47,False,parapet=False)
box(0,0,5.8,9,4.6,3.16,'brick')
for k in [-1,1]:
 box(k*6.01,0,5.8,3.48,6.4,.73,'brick')
 box(k*4.69,0,5.89,.56,4.6,.4,'grey')
for k in [-1,1]:
 for i in range(2):
  box(k*4.51,0,6.24+i*1.28,.115,.75,.78,'hollow')
  for j in [1.01,2.97]:
   box(k*j,-2.34,6.25+i*1.28,.73,.11,.74,'hollow')
   box(k*j,-2.39,6.17+i*1.28,.88,.2,.08,'grey')
box(0,2.34,5.86,1.94,.17,2.42,'old')
j=len(verts);gable(9.47,5.68,8.91,1.34,True);spin(j,0)
flush('SmallEastArrow')

# Daily courtyard details. Small items at a domestic scale, without attributed addresses.
cyl(0,0,.01,.26,.59,'463832',14,.437)
cyl(0,0,.6,.439,.18,'514338',14,.369)
cyl(0,0,.78,.37,.045,'wood',15)
cyl(0,0,.825,.319,.016,'273433',15)
flush('Jar')
for x in (-1.52,1.52):
 cyl(x,0,0,.044,2.29,'wood')
for i in range(18):
 def pt(u):return (-1.52+u*3.04,0,2.16-.43*u*(1-u))
 beam(pt(i/18),pt((i+1)/18),.014,'old',5)
for j in range(4):
 for i in range(8):
  x=-1.31+j*.694+i*.071
  box(x,.035*sin(i*1.5),.97+.118*(j%2),.087,.057,1.12-.1*(j%2),['linen','indigo','sand','stone'][j])
flush('Wash')
for x in (-1.9,1.9):
 for y in (-1.45,1.45):cyl(x,y,0,.059,2.73,'wood',7)
for j in range(12):
 y=(j-5.5)*.28
 beam((-2.14,y,2.66),(2.14,y,2.66),.045,'wood',5)
for x in [-1.9,0,1.9]:
 beam((x,-1.66,2.61),(x,1.66,2.61),.06,'wood',5)
for i in range(157):
 ball(rng.uniform(-2,2),rng.uniform(-1.51,1.51),rng.uniform(2.7,2.99),.375,.31,.23,rng.choice(['leaf','49642a','586a38','617c39']),6,3)
flush('Trellis')

# The railway cut across the inside corner. No inscription over a railway opening.
base(17,6,11.96,9.18,8,False);flush('RailArch')
def stone_passage():
 for sign in [-1,1]:
  box(sign*12.54,0,-3.1,15,10.45,8.96,'brick')
  box(sign*12.54,0,-2.9,15.6,10.76,3.45,'grey')
 for j in range(36):
  ab=[pi*j/36,pi*(j+1)/36]
  pts=[(5.11*cos(t),z) for t in ab for z in (-.85+5.11*sin(t),5.82)]
  emit([(x,y,z) for y in (-5.2,5.2) for x,z in pts],[(0,1,3,2),(4,6,7,5),(0,2,6,4),(1,5,7,3)],'brick')
  for y in (-5.28,5.28):
   a,b=ab
   emit([(r*cos(t),y,-.85+r*sin(t)) for r,t in [(5.11,a),(5.11,b),(5.68,b),(5.68,a)]],[(0,1,2,3)],'grey' if j%2 else 'brick2')
 for k in [-1,1]:
  box(0,5.04*k,5.82,40.09,.67,1.11,'brick2')
  box(0,5.04*k,6.88,40.11,.79,.14,'grey')
 flush('Watergate')
stone_passage()
