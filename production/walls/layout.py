from assets import *
atlas=json.loads((HERE/'artifacts/atlas.json').read_text())
sets={}
def put(key,x=0,y=0,z=0,a=0,w=1,d=1,h=1,speed=0):
 assert key in assets,key
 items.setdefault(key,[]).append((x,y,z,a,w,d,h,speed))
def rand(a,b):return rng.uniform(a,b)
def band(key,x0,y0,x1,y1,width,z,h):
 dx=x1-x0;dy=y1-y0
 put(key,(x0+x1)/2,(y0+y1)/2,z,atan2(dy,dx),hypot(dx,dy)+.08,width,h)
def lane(x,y,x1,y1,width=14):band('Road',x,y,x1,y1,width,-.13,.27)
def field(x,y,w,d,z=0):put('Field',x,y,z-3,0,w,d,3)
def row(start,end,y=0,a=0,base=0,h=12,d=1,teeth=True):
 n=ceil((end-start)/20);pitch=(end-start)/n
 for i in range(n):
  u=start+(i+.5)*pitch
  put('Curtain'+str(i%4),u*cos(a)-y*sin(a),y*cos(a)+u*sin(a),base,a,pitch/20,d,h/12)
 if teeth:
  for j in range(1,ceil((end-start)/114)):
   u=start+j*114
   if u>end-16:continue
   v=y-10.7*d
   put('Bastion',u*cos(a)-v*sin(a),v*cos(a)+u*sin(a),base,a,1,d,h/12)
def river(x0,y0,x1,y1,width):
 band('Water',x0,y0,x1,y1,width,-2.51,.01)
def foliage(x,y,f=1):
 scale=f*rand(.73,1.3)
 put('Elm'+str(rng.randrange(3)) if hypot(x,y)<255 else 'Grove',x,y,.02,rand(0,6.28),scale,scale,scale)
def roofscape(x0,x1,y0,y1,step=23,fine=True):
 for y in range(y0,y1,step):
  for x in range(x0,x1,24):
   if rng.random()<.10:continue
   xx=x+rand(-1.6,1.6)
   dist=hypot(x,y)
   if dist<245 and fine:
    put('Yard'+str(rng.randrange(3)),xx,y,0,0,rand(.91,1.07),step/31,rand(.8,1.25))
   elif dist<490:put('YardMid'+str(rng.randrange(3)),xx,y,0,0,rand(.91,1.07),step/31,rand(.8,1.22))
   else:
    put('Roof',xx,y,0,0,rand(.7,1.18),rand(.78,1.2),rand(.65,1.1))
    put('Roof',xx,y+9,0,0,rand(.68,1.16),.78,rand(.58,.93))
   if rng.random()<.31:foliage(xx-9,y+6,rand(.81,1.6))
def waterbank(y,w):
 # ground reaches the masonry lips; water is 2.5 m below the bank.
 field(0,(y+w*.5+1200)/2,3000,1200-y-w*.5)
 field(0,(y-w*.5-1500)/2,3000,1500+y-w*.5)
 river(-1500,y,1500,y,w+.3)
 for k in [-1,1]:put('Stone',0,y+k*w/2,-2.9,0,3000,.53,3.13)
def crossing(y,w=14,x=0,l=46):
 put('Road',x,y,-.33,0,w,l,.5)
 for sign in [-1,1]:
  for i in range(ceil(l/4.7)):put('Fence1',x+sign*(w/2-.2),y-l/2+4.7*i,.16,pi/2)
  for i in [-1,1]:put('Stone',x,y+14*i,-3,0,w,1.2,2.72)
def railrow(y):
 for i in range(-42,42):put('Track',20*i,y)
 for i in range(-24,24):
  x=32*i+16
  put('Telegraph',x,y-4)
def people(x0,x1,y0,y1,count,hd=0):
 for i in range(count):
  x=rand(x0,x1);y=rand(y0,y1);q=rng.choice([0,pi])+hd;f=rand(.89,1.06)
  put('Citizen'+str(i%3),x,y,.165,q,f,f,f,rand(.77,1.34))
def flock(x,y,z,speed,n=9):
 for i in range(n):put('Swift',x+rand(-9,9),y+rand(-9,9),z+rand(-3,3),-.94+rand(-.13,.12),1,1,1,speed+rand(-.4,.4))
def corner():
 put('Corner')
 row(-900,-20,-0.5)
 row(20,900,0,pi/2)
 field(-555,563,1290,1300)
 river(113,-86,113,1198,46)
 river(-1200,-108,136,-108,42)
 field(866,504,1460,1700);field(0,-722,3350,1186)
 for i in range(-48,50):
  t=i*20
  if t>=0:put('Track',46,t,0,pi/2)
  elif t<0:put('Track',t,-49)
 for i in range(8):
  t=(i+.5)*pi/16
  put('Track',46*cos(t),-49*sin(t),0,pi/2-t,.47,1,1)
 for j in range(365):
  a=rng.choice([-1,1]);t=rand(10,680)
  if a>0:put('Weeds',rand(11,17),t)
  else:put('Weeds',-t,-rand(11,16))
 for i in range(18):
  put('Telegraph',46,9+i*32,0,pi/2)
  put('Telegraph',-586+i*32,-54)
 for j in range(4):
  for v in range(21):
   foliage(-54-j*13,29+v*21,rand(.67,1.1))
 for i in range(80):
  u=-rand(60,550)
  if u<-100:foliage(u,-65)
  foliage(-35,-u)
 for i in range(85):foliage(-rand(80,720),rand(-180,-150))
 roofscape(-834,-53,58,923)
 roofscape(166,597,60,426,30,False)
 roofscape(-741,-120,-643,-213,37,False)
 for i in range(58):
  foliage(-rand(29,410),30,1.28)
 for i in range(155):
  put('Weeds',rand(62,85),rand(-65,180),0,0,1.6,1.6,1.31)
 put('Stone',89.65,557,-3,0,1,1288,3.15);put('Stone',-553,-86.54,-3,0,1289,1,3.1)
 # short north-facing link towards Dongbianmen
 row(-365,-148,21,pi,0,6.2,.57,False)
 put('Foot4',-160,-21,0,0,.94,1,.92);put('SmallGate',-160,-21,7.1,pi,.98,.7,.79)
 crossing(-108,11,225,59)
 flock(-39,63,34,7.35,10)
def stair(x,y,h,side):
 put('Ramp'+str(int(side<0)),x,y,0,0,1,1,h/11.7)
def baseCity(h=12):
 # Distant courtyard roofs and orchards only; leave an alley inside the wall.
 for k in (-1,1):
  for j in range(25):
   x=k*(24+j*23)
   for i in range(28):
    y=57+i*23
    if rng.random()<.08:continue
    f=rand(.78,1.12);dist=hypot(x,y)
    if dist<217:put('Yard'+str(rng.randrange(3)),x,y,0,0,1,.73,f)
    elif dist<381:put('YardMid'+str(rng.randrange(3)),x,y,0,0,1,.73,f)
    else:put('YardFar',x,y,0,0,1,.73,f)
    if rng.random()<.44:foliage(x+k*9,y+3,rand(.9,1.62))
  for j in range(44):foliage(k*(26+j*14),rand(28,41),rand(.75,1.5))
  for j in range(25):foliage(k*(75+rand(1,5)+j*25),-rand(18,25),rand(.7,1.47))
  for j in range(235):
   x=k*rand(25,470)
   put('Weeds',x,rand(-16,-11.1),.05,rand(-2,2),1,1,rand(.4,1))
  for j in range(36):
   x=k*(60+j*15)
   put('StoreFar',x,34,0,0,1,.83,rand(.64,1.19))
 lane(0,0,0,810,20)
 lane(-580,24,580,24,13)
def paired(w,h):
 for sign in (-1,1):
  a=0 if sign==1 else pi
  row(w/2-.36,880,0,a,0,h)
  if sign==-1:
   # on the opposite half the parapets must also face outwards
   for key,rs in items.items():
    if not (key.startswith('Curtain') or key=='Bastion'):continue
    for j,r in enumerate(rs):
     if r[3]==pi and r[0]<0:rs[j]=(r[0],-r[1],0,0,*r[4:])
  stair(sign*(w/2-4),14.4,h,sign)
def suburb(y):
 for side in [-1,1]:
  for i in range(36):
   x=(i*18+34)*side
   if i<10 or rng.random()<.4:put('StoreFar',x,y-58,0,pi,1.43,1.07,rand(.65,1.11))
   foliage(x,y-rand(38,64))
  for i in range(15):
   if y==-173 and i<4:continue
   put('StoreFar',21*side,y-40-i*14,0,-side*pi/2,1.1,1,rand(.63,1.14))
 for j in range(440):
  x=rand(33,700)*rng.choice([-1,1])
  put('Roof',x,y-rand(89,550),0,0,rand(.7,1.28),rand(.7,1.27),rand(.7,1.4))
def east():
 waterbank(-119,33);baseCity();paired(39.9,11.7)
 put('Foot0')
 put('EastHall',0,0,11.7)
 railrow(-34)
 crossing(-119,15,0,44)
 lane(0,-481,0,8,14)
 # P025: crossing keeper's cabin, lifted booms and roadside paling
 for k in [-1,1]:
  put('Barrier'+str(int(k==1)),k*7.43,-37)
  for i in range(11):put('Fence1',k*(8.2+i*4.74),-37)
  for i in range(7):put('Weeds',k*rand(12,29),rand(-63,-45))
 put('Booth',12,-36)
 for sign in (-1,1):
  for i in range(6):
   for j in range(8):put('Weeds',sign*(15+j*3.5),-58-i*5,.02,.13*i,1,1,rand(.57,1.12))
  for i in range(5):put('Fence0',sign*(19+i*4.81),-63)

 for sign in [-1,1]:
  for i in range(24):
   put('Weeds',sign*rand(8,46),rand(-27,-14),0,0,1.7,1,1.3)
  for i in range(19):put('Fence0',sign*(9.16+i*4.7),-29)
 people(-5.3,-3.6,-81,3,12)
 people(3.4,5.9,-65,8,12)
 for x in (-44,36):foliage(x,-61,1.24)
 for k in [-1,1]:
  for j in range(20):foliage(k*rand(58,155),rand(-93,-62))
 suburb(-119)
 flock(-34,34,38,7)
def wall():
 waterbank(-101,28)
 baseCity();row(-940,940)
 railrow(-49)
 for j in range(460):
  put('Weeds',rand(-155,161),rand(-16.3,-11),.04,1,1,1,rand(.4,1.2))
 for k in range(32):
  x=-460+k*20
  for j in range(14):put('Roof',x,-131-j*15,0,0,rand(.72,1.2),.96,rand(.6,1.26))
  foliage(x,-119)
 flock(-2,28,22,7,6)
def chong():
 waterbank(-114,29);baseCity()
 put('Foot1');put('OldHall',0,0,10.2,0,1.,1.1,.95)
 put('Foot4',-39,0,0,0,1.26,1.85,1.33)
 row(-940,-50);row(-29,-21);row(21.3,940)
 stair(18,15,10.2,1)
 lane(0,-205,0,35,18);lane(-39,-19,-39,25,9)
 lane(-39,-19,-3,-66,10)
 crossing(-114,18,0,46);railrow(-38)
 for k in [-1,1]:
  put('Barrier'+str(int(k==1)),k*8,-41)
  for i in range(6):put('Fence1',k*(10+i*4.82),-41)
 for j in range(54):put('Weeds',rand(-16,16),rand(-12,12),10.28,0,1,1,rand(.37,1.58))
 for k in [-1,1]:
  people(4*k,6*k,-98,20,16)
  for x in range(0,14):foliage(k*(65+12*x),-60)
 suburb(-114)
 flock(-63,74,36,8)
def front():
 waterbank(-244,24)
 baseCity()
 for key,x,y,z in [('Platform',0,0,0),('Timber',0,0,14.7),('Arrow',0,-158.4,0),('Bridge',0,-244.2,0),('Station',185,-112.2,0),('Paifang',0,-303.6,.31),('Inscription',0,-303.6,.31)]:put(key,x,y,z)
 row(-880,-67);row(67,880)
 put('Road',0,-97,-.14,0,144,209,.26)
 lane(0,-179,0,-225,36)
 for side in [-1,1]:
  for i in range(18):
   x=(98+i*21)*side
   for j in range(3):put('Track',x,-45-9*j)
   if side<0:put('Roof',x,-102,0,0,1.06,2,1.06)
   foliage(x,-25)
  for j in range(5):
   put('Telegraph',side*66,-170+j*32,0,pi/2)
  for j in range(17):foliage(side*rand(80,312),rand(-209,-154))
  lane(side*57,-176,side*57,46,16)
  lane(side*58,-177,side*2,-221,13)
  for j in range(21):foliage(side*rand(21,42),rand(-42,-26),.78)
  people(side*53,side*60,-127,25,25)
  people(side*8,side*12,-230,-179,9)
  people(side*7,side*31,-124,-24,24)
 for j in range(22):
  put('Roof',rand(-388,388),rand(190,475),0)
 for k in [-1,1]:
  for j in range(6):
   put('Shop'+str([0,3,1,0,5,1][j]),k*21,-302-j*12,0,-k*pi/2)
 flock(-22,5,61,8,18)
def court(width,depth,h,tower,tw,td,th,corner=9):
 # Main building at (0,0), inner city lies to the north of this local diagram.
 for k in [-1,1]:
  u=width*k
  if h>9:
   put('Foot5',u,-26,0,pi/2,1,1,h/12)
   band('Stone',u,0,u,-18,6,0,h)
   band('Stone',u,-34,u,-depth+corner,6,0,h)
  else:band('Stone',u,0,u,-depth+corner,4.3,0,h)
  pts=[(u,-depth+corner)]+[(k*(width-corner+corner*cos(j*pi/18)),-depth+corner-corner*sin(j*pi/18)) for j in range(1,10)]
  for j,(p,q) in enumerate(zip(pts,pts[1:])):
   v0=j*pi/18;v1=(j+1)*pi/18
   half=3 if h>9 else 2.15
   def arc(theta,r):
    return (k*(width-corner+r*cos(theta)),-depth+corner-r*sin(theta))
   edgePts=[arc(v0,corner-half),arc(v0,corner+half),arc(v1,corner+half),arc(v1,corner-half)]
   emit([(x,y,z) for z in (0,h) for x,y in edgePts],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],'brick')
   for sign in (-1,1):band('Stone',*arc(v0,corner+sign*(half-.2)),*arc(v1,corner+sign*(half-.2)),.58,h,.95)
  band('Stone',k*(width-corner),-depth,6*k,-depth,5,0,h)
  wallW=3 if h>9 else 2.15
  for dx in [-wallW+.29,wallW-.29]:
   for lo,hi in [(0,-18),(-34,-depth+corner)] if h>9 else [(0,-depth+corner)]:
    band('Stone',u+dx,lo,u+dx,hi,.6,h,.88)
   band('Stone',k*(width-corner),-depth+dx,k*6,-depth+dx,.58,h,.93)
  if tower!='OuterLookout':
   for j in range(1,19):
    if 17<j*4.05<36 or j*4.05>depth-corner:continue
    put('Fence0',u-k*1.5,-j*4.05,h,pi/2,.86,.71,.61)
 if tower=='OuterLookout':
  put('Foot4',0,-depth)
 else:
  put('Stone',0,-depth,0,0,tw+5,td+6,h)
  put('Stone',0,-depth,h,0,tw+5.3,td+6.2,.58)
 put(tower,0,-depth,h+.2,0,tw/({'Lookout':32,'BarbicanNorth':34,'OuterLookout':12}[tower]),td/(16 if tower=='Lookout' else 12 if tower=='BarbicanNorth' else 7),th/(8 if tower=='OuterLookout' else 17 if tower=='Lookout' else 19.3))
def west():
 waterbank(-129,31);baseCity()
 paired(40.9,10.75);put('Foot2');put('OldHall',0,0,10.75,0,32/31.5,15.6/15.3,1)
 court(41,78,11.5,'Lookout',32,14,17,14)
 put('SmallGate',41,-26,11.25,pi/2,.95,.84,.87)
 railrow(-26)
 lane(0,-26,0,20,10)
 lane(-61,-26,58,-26,13)
 lane(-61,-26,-61,-89,12);lane(-61,-89,0,-108,13)
 lane(0,-105,0,-302,14)
 crossing(-129,14,0,42)
 for j in range(27):
  if j not in (2,3,4,5):put('Fence0',-79+j*5,-39)
 for side in [-1,1]:
  for j in range(31):foliage(side*rand(63,260),rand(-106,-55))
 people(-66,-57,-86,-32,9)
 people(-35,35,-23,-19,9,pi/2)
 suburb(-129)
 flock(54,48,37,5,8)
def north():
 waterbank(-173,36);baseCity()
 row(-915,-17);row(17,913)
 put('Foot2',0,0,0,0,.89,.88,1.08)
 court(40.5,126,12.6,'BarbicanNorth',34,12,19.3,14)
 lane(0,-390,0,-149,12)
 crossing(-173,14,0,46)
 lane(0,-145,58,-126,11)
 lane(58,-126,58,-26,11)
 lane(58,-26,0,-26,11)
 railrow(-26)
 for side in [-1,1]:
  for j in range(35):foliage(side*rand(68,300),rand(-131,-42))
  people(side*4,side*6,-209,-153,10)
 suburb(-173)
 flock(-53,-55,39,10)
def south():
 waterbank(-96,29)

 for side in [-1,1]:
  lane(0,0,0,885,21)
  for i in range(25):
   put('Roof',side*24,28+i*17,0,pi/2,rand(.73,.87),1.08,rand(.71,1.1))
  for i in range(380):
   x=side*rand(43,725);y=rand(40,869)
   if i%11:foliage(x,y)
   else:put('Roof',x,y,0,0,1.6,2,1.66)
  for i in range(125):
   put('Weeds',side*rand(25,150),rand(-75,-12),.08,0,1.26,1.44,rand(.34,1.34))
  band('Stone',side*34,48,side*34,766,.8,0,4.22)
  band('Park',side*34,48,side*34,766,.93,4.22,.48)
 for h in range(3):cyl(507,587,1+h*9,18-h*3,14,'azure',32,6)
 flush('DistantAltars');put('DistantAltars')
 row(-938,-14,0,0,0,6.3,.56);row(14,925,0,0,0,6.3,.56)
 put('Foot3')
 put('OldHall',0,0,8.3,0,24/31.5,10.5/15.3,18/22)
 court(21,39,7.85,'OuterLookout',12.8,6.5,8,6)
 crossing(-96,14,0,36);lane(0,-240,0,580,12)
 people(-2,2,-94,7,16)
 for i in range(45):foliage(rand(45,401)*rng.choice([-1,1]),rand(-73,-29))
 flock(-41,32,35,7)

def allcity():
 # city limit and matrix of developable land matched to the web atlas
 from mathutils.geometry import tessellate_polygon
 def poly(poly,c,ground):
  vs=[Vector((x,y,ground)) for x,y in poly]
  ids=tessellate_polygon([vs]);emit(vs,ids,c)
 field(0,0,27900,27900,-2)
 interior=atlas['inner'][:-1];outer=atlas['outer']
 poly(interior,'dust',0);poly(outer,'dust',0)
 def inside(pt,p):
  x,y=pt;odd=False
  for (x0,y0),(x1,y1) in zip(p,p[1:]+[p[0]]):
   if (y0>y)!=(y1>y) and x<x0+(x1-x0)*(y-y0)/(y1-y0):odd=not odd
  return odd
 def link(poly,key,width,elev,depth):
  for (x,y),(u,v) in zip(poly,poly[1:]):band(key,x,y,u,v,width,elev,depth)
 def grid(u,v):return ((u-663)*8.38,(951-v)*6.60)
 def rect(u,v,x,y,c):
  a,b=grid(u,v);l,m=grid(x,y)
  put(c,(a+l)/2,(b+m)/2,-.02,0,abs(l-a),abs(b-m),.38)
 parks=[(610,570,716,735),(625,486,702,570),(548,406,615,566),(524,568,607,820),(617,736,720,822),(684,1167,881,1418),(548,1204,648,1423),(820,152,862,212),(445,1331,544,1420)]
 for r in parks:rect(*r,'Park')
 rect(618,581,708,727,'Field')
 rect(640,816,686,847,'Road');rect(649,845,676,931,'Road')
 for water in atlas['lakes']:poly(water,'water',.94)
 flush('Lakes')
 ob=assets['Lakes']
 put('Lakes')
 sz=1010;blocked=np.zeros((sz,sz),bool)
 def reserve(x,y,r):
  i=int(x/10+505);j=int(y/10+392);m=int(r/10)+1
  blocked[max(0,i-m):i+m+1,max(0,j-m):j+m+1]=1
 def edge(poly,key,w,elev,h,margin):
  link(poly,key,w,elev,h)
  for (x,y),(u,v) in zip(poly,poly[1:]):
   n=1+int(hypot(x-u,y-v)/12)
   for j in range(n):reserve(x+(u-x)*j/n,y+(v-y)*j/n,margin)
 for polyline in [atlas['inner'],outer]:
  edge(polyline,'Stone',19,0,13,27)
 for i,coords in enumerate([
 [249,947,251,538,255,256,255,200,305,176,395,124,434,112,462,105,510,121,793,126,1011,129,1043,134,1058,161,1057,252,1056,570,1055,918,1045,946,1065,972],
 [167,970,242,970,281,968,393,968,429,982,463,968,636,975,650,983,663,989,677,981,694,975,845,970,864,984,875,986,898,970,1065,972,1136,975],
 [249,920,172,918,169,1110,166,1324,166,1466,308,1460,480,1449,579,1444,663,1445,904,1445,1061,1466,1110,1471,1115,1404,1135,1360,1122,1108,1126,937,1052,937]]):
  edge([grid(u,v) for u,v in zip(coords[::2],coords[1::2])],'Water',40,.025,.17,36)
 for name,w,l in atlas['roads']:edge(l,'Road',max(11,w),.42,.22,11)
 for l in atlas['rails']:edge(l,'Stone',4,.67,.17,9)
 for n,x,y,side,main,arrow,enclosure in atlas['gates']:
  a={'南':0,'东':pi/2,'北':pi,'西':-pi/2}[side]
  if main:put('Hall3',x,y,11,a,1.52,1.53,1)
  put('Stone',x,y,0,a,39,23,13)
  if arrow:
   k=158 if n=='正阳门' else 90 if n=='德胜门' else 55
   xx=x+k*sin(a);yy=y-k*cos(a)
   put('Stone',xx,yy,0,a,35,16,12);put('Roof',xx,yy,12,a,1.91,1.82,1.84)
  reserve(x,y,70)
 for water in atlas['lakes']:
  xs,ys=zip(*water)
  for x in range(int(min(xs)),int(max(xs)),12):
   for y in range(int(min(ys)),int(max(ys)),12):
    if inside((x,y),water):reserve(x,y,13)
 for u,v,x,y in parks+[(636,805,690,946),(564,950,749,983)]:
  left,top=grid(u,v);right,bottom=grid(x,y)
  blocked[int(left/10+505):int(right/10+506),int(bottom/10+392):int(top/10+393)]=1
 for y in range(-3340,5400,32):
  for x in range(-4130,3930,25):
   if blocked[int(x/10+505),int(y/10+392)] or not(inside((x,y),interior) or inside((x,y),outer)):continue
   if rng.random()<( .63 if y<-750 and abs(x)>1650 else .12):continue
   put('YardFar',x,y,0,0,rand(.85,1.18),rand(.80,1.15),rand(.78,1.24))
   if rng.random()<.15:put('Grove',x,y+12,.31)
 # A ribbon of settlement continues beyond the city gates. Its outer buildings are proxies.
 for n,x,y,side,main,arrow,enclosure in atlas['gates']:
  if n=='正阳门' or n=='宣武门' or n=='崇文门':continue
  a={'南':0,'东':pi/2,'北':pi,'西':-pi/2}[side]
  sc=sin(a);cc=cos(a)
  end=rand(1440,2600)
  band('Road',x+sc*25,y-cc*25,x+sc*end,y-cc*end,19,-1.53,2.4)
  for i in range(480):
   dist=rand(135,end*.76)
   off=rng.choice([-1,1])*rand(23,165)*(1.4-dist/end)
   X=x+sc*dist+cc*off;Y=y-cc*dist+sc*off
   if abs(off)>20 and not (inside((X,Y),interior) or inside((X,Y),outer)):
    put('Roof' if i%3 else 'Grove',X,Y,-1,0,1,.95,1)
 for i in range(18000):
  x=rand(-11300,11300);y=rand(-8750,10200)
  if inside((x,y),interior) or inside((x,y),outer):continue
  if i%4==0:put('Grove',x,y,0)
  else:put('Park',x,y,-1.95,0,rand(63,300),rand(34,181),.06+rand(0,.38))
 # Palace and southern altars as visible low-resolution ensembles
 for u,v,x,y in [(618,581,708,727),(684,1167,881,1418),(548,1204,648,1423)]:
  link([grid(u,v),grid(x,v),grid(x,y),grid(u,y),grid(u,v)],'Stone',8,.5,10)
 for v in [920,816,785,727,700,674,652,634,616,582,530,401,274,246]:
  put('Hall3',*grid(663,v),5,0,2.6,2.1,1.4)
 for k in [-1,1]:
  for j in range(3):
   for l in range(8):
    x,y=grid(663+k*(15+j*10),593+l*16)
    box(x,y,0,48,20,10,'rouge');deck(x,y,10,56,26,6,'ochre',11)
   for i in range(90):
    x,y=grid(663+rand(10,42)*k,rand(743,812))
    put('Grove',x,y,0,0,1.36,1.36,1.66)
 for j in range(550):
  x,y=grid(rand(696,864),rand(1180,1412))
  put('Grove',x,y,.4,0,rand(1,2),rand(1,2),rand(1,2))
 for j in range(3):cyl(*grid(803,1248),j*9,25-j*5,16,'azure',24,7)
 for j in range(3):cyl(*grid(803,1358),j*1.6,40-j*6,1.7,'lime')
 flush('Altars');put('Altars')

def save():
 global items
 for build in [corner,east,wall,chong,front,west,north,south]:
  items={};build();sets[build.__name__]=items;output(build.__name__,items)
 items={};allcity();sets['city']=items;sets['return']=items
 output('city',items);output('return',items)
 libraryFile()
def output(name,items):
 if verts:
  label='Tail_'+name
  flush(label);items[label]=[(0,0,0,0,1,1,1,0)]
 info=next((k,l) for k,l,title in shots if k==name)
 n=info[1]*24
 with (work/(name+'.bin')).open('wb') as f:
  f.write(struct.pack('II',n,len(items)))
  for k,vals in items.items():
   f.write(struct.pack('40sI',k.encode(),len(vals)));np.array(vals,dtype=np.float32).tofile(f)
  for i in range(n):
   loc,target,lens=pose(name,i/(n-1))
   f.write(struct.pack('7f',*loc,*target,lens))
 print(name,n,sum(map(len,items.values())),flush=True)
