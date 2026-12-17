from kit import *
def tram():
 box(0,0,.61,2.4,10.6,.27,'iron')
 box(0,0,.85,2.42,10.67,1.14,'green')
 box(0,0,1.93,2.46,10.7,.12,'ochre')
 box(0,0,2.054,2.21,10.34,1.13,'glass')
 box(0,0,3.15,2.46,10.68,.37,'ivory')
 box(0,0,3.5,2.74,11.01,.18,'old')
 deck(0,0,3.68,2.71,10.96,.32,'grey',.38)
 box(0,0,3.96,1.46,7.32,.26,'old')
 box(0,0,4.21,1.71,7.59,.11,'grey')
 for sign in [-1,1]:
  x=sign*1.205
  for j in range(-6,7):
   y=j*.875
   box(x,y,2.04,.128,.105,1.21,'ivory')
   if j<6:
    box(x,y+.433,2.86,.112,.815,.047,'wood')
    box(x,y+.433,3.10,.174,.802,.113,'linen')
   if abs(j)<5:
    box(sign*.74,y,1.1,.58,.53,.46,'wood')
  for k in range(11):box(sign*.74,(k-5)*.63,4,.04,.12,.19,'linen')
  for z in [.91,1.13,1.84,2.04,3.41]:box(x,0,z,.095,10.66,.034,'ochre' if z<2 else 'wood')
  for y in [-4.43,4.43]:
   box(x,y,.94,.09,1.52,2.15,'wood')
   for side in [-1,1]:
    box(x+sign*.05,y+side*.33,1.79,.042,.52,1.13,'glass')
    beam((x+sign*.136,y+side*.64,.94),(x+sign*.136,y+side*.64,2.18),.036,'steel')
   box(x,y,.61,.43,1.62,.17,'iron')
  for j in range(-2,3):
   box(j*.565,sign*5.23,2.02,.074,.134,1.13,'ivory')
  box(0,sign*5.26,2.06,2.33,.11,.078,'ivory')
  box(0,sign*5.35,3.2,1.22,.04,.26,'ink')
  box(0,sign*5.37,.61,2.28,.3,.21,'iron')
  for j in [-1,1]:
   box(j*.89,sign*5.38,1.78,.18,.1,.15,'red')
   beam((j*.43,sign*5.42,1.18),(j*.43,sign*5.42,1.81),.024,'steel')
  for r,c,l in [(.253,'iron',5.46),(.21,'stone',5.53),(.177,'light',5.58)]:
   beam((0,sign*5.31,1.49),(0,sign*l,1.49),r,c,18)
  for y in [-2.84,2.84]:
   box(sign*.9,y,.34,.26,2.62,.43,'iron')
   for j in [-.7,.7]:
    beam((0,y+j,.35),(sign*.8,y+j,.35),.346,'rubber',18)
    beam((sign*.8,y+j,.35),(sign*1.075,y+j,.35),.171,'steel',12)
    box(sign*1.11,y+j,.4,.055,.22,.24,'iron')
  for i in range(8):
   box(x,(i-3.5)*.855,1.24,.056,.7,.42,'green')
  for h in [.25,.42,.59]:
   box(0,sign*5.51,h,1.94,.09,.053,'iron')
 for x in [-.58,.58]:
  for y in [-3.16,-1.82,1.82,3.16]:cyl(x,y,3.96,.126,.31,'grey')
 cyl(0,.83,4.22,.16,.22,'iron')
 beam((0,.83,4.36),(0,-3.65,6.53),.047,'iron')
 beam((0,-3.69,6.53),(0,-3.89,6.53),.069,'steel')
 beam((0,.83,4.38),(0,-.42,4.62),.064,'steel')
 beam((0,-3.69,6.53),(0,-5.23,2.07),.012,'wood',5)
 flush('Tram')
tram()
def wheel():
 n=36 if HIGH else 20
 for i in range(n):
  a=i*2*pi/n;b=(i+1)*2*pi/n
  for r,c,t in [(.328,'rubber',.024),(.304,'steel',.008)]:
   beam((0,r*cos(a),r*sin(a)),(0,r*cos(b),r*sin(b)),t,c,6)
  if HIGH or i%2==0:beam((.038*(-1)**i,0,0),(0,.3*cos(a),.3*sin(a)),.0042,'steel',4)
 beam((-.068,0,0),(.068,0,0),.042,'iron')
 flush('Wheel')
wheel()
def cycle():
 def part(y,z,v,w,r=.019):
  beam((0,y,z),(0,v,w),r,'iron')
 part(-.54,.35,-.14,.89)
 part(-.54,.35,0,.31)
 part(-.14,.96,0,.31,.024)
 part(.44,.89,0,.31)
 part(-.14,.87,.44,.89)
 part(.44,.89,.55,.35)
 part(.41,1.04,.47,.75)
 box(0,-.155,.9,.19,.26,.067,'wood')
 beam((-.295,.4,1.05),(.295,.4,1.05),.017,'steel')
 for sign in [-1,1]:
  beam((sign*.27,.41,1.05),(sign*.27,.28,1.03),.024,'iron')
  for y,z in [(-.54,.35),(.55,.35)]:
   for i in range(10):
    a=(i/10+.12)*pi*.79;b=((i+1)/10+.12)*pi*.79
    beam((0,y+.378*cos(a),z+.378*sin(a)),(0,y+.378*cos(b),z+.378*sin(b)),.021,'iron',5)
  beam((sign*.089,-.54,.35),(sign*.089,-.54,.81),.011,'steel')
 box(0,-.54,.81,.29,.43,.022,'iron')
 flush('Bicycle')
 box(0,-1.04,.77,.98,.76,.15,'wood')
 box(0,-1.32,.92,.99,.2,.53,'green')
 for sign in [-1,1]:
  box(sign*.49,-1.05,.77,.064,.76,.48,'wood')
  beam((sign*.49,-1.4,.8),(sign*.49,-1.26,1.95),.014,'iron')
  beam((sign*.49,-1.4,.8),(sign*.49,-.87,1.99),.014,'iron')
  beam((sign*.11,-.13,.59),(sign*.52,-1,.44),.032,'iron')
 beam((-.67,-1.03,.35),(.67,-1.03,.35),.039,'iron')
 box(0,-1.11,1.98,1.06,.69,.065,'linen')
 box(0,-1.42,1.76,1.08,.079,.22,'linen')
 flush('Rickshaw')
cycle()
def torso(i):
 c=['coat','linen','jade','grey','plaster','indigo'][i]
 # Local origin at hips. Integrated neck, turned collar, hair or a cotton cap.
 sections=[(-.08,.174,.112),(-.04,.176,.114),(.105,.155,.104),(.145,.159,.109),(.26,.163,.112),(.385,.191,.119),(.443,.201,.109),(.48,.167,.098),(.516,.087,.076)]
 n=16
 for j in range(len(sections)-1):
  vs=[(cos(i*2*pi/n)*w,sin(i*2*pi/n)*d,h) for h,w,d in sections[j:j+2] for i in range(n)]
  emit(vs,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],c)
 cyl(0,0,.49,.095,.031,c)
 for dx in [-1,1]:
  beam((0,.125,.425),(dx*.116,.079,.484),.019,c,7)
  if c=='coat':box(dx*.089,.103,.278,.082,.009,.07,c)
 cyl(0,0,.46,.068,.158,'skin')
 cyl(0,0,.507,.102,.049,c)
 for k in range(4):ball(.015,.115,.13+k*.095,.012,.013,.012,'wood',5,3)
 ball(0,.007,.699,.106,.114,.14,'skin',14,9)
 ball(0,.113,.685,.019,.026,.026,'skin',6,5)
 for sign in [-1,1]:
  ball(sign*.1,.002,.685,.018,.021,.031,'skin',6,5)
  ball(sign*.042,.109,.711,.016,.007,.005,'ink',6,4)
 ball(0,-.016,.757,.112,.115,.095,'ink')
 if i%3==0:
  cyl(0,0,.771,.127,.067,'indigo',16,.109)
  ball(0,.103,.77,.106,.086,.014,'ink')
 elif i%3==1:
  cyl(0,0,.779,.209,.022,'ochre',20)
  cyl(0,0,.797,.136,.091,'linen',16,.096)
 else:ball(0,-.112,.734,.074,.078,.081,'ink')
 flush('Person'+str(i))
for i in range(6):torso(i)
for i,c in enumerate(['coat','linen','jade','grey','plaster','indigo','skin','indigo','old','brick2']):
 # Z points from proximal to distal joint, scaled to exact length at playback.
 arm=i<7;r=.057 if arm else .079
 cyl(0,0,.02,r,.96,c,9,r*.79)
 ball(0,0,.05,r,r,.112,c,9,4)
 ball(0,0,.965,r*.8,r*.8,.094,c,8,4)
 flush('Limb'+str(i))
ball(0,.05,.034,.056,.132,.051,'rubber');box(0,.048,-.018,.11,.246,.024,'grey');flush('Shoe')
ball(0,0,0,.039,.048,.071,'skin',7,4);flush('Hand')
