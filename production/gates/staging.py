import layout as L
from layout import *
from streets import spec
# Keep an open lane from the street to the tunnel. Near houses are individual compounds.
def neighbourhood(key):
 for side in (-1,1):
  for j in range(15):
   y=43+31*j
   for k in range(14):
    x=side*(32.3+k*23)
    near=hypot(x*.9,y*.68)
    typ='Fine' if near<95 or (key=='market' and near<173) else 'Lane' if near<190 else ''
    i=rng.randrange(4)
    if typ:
     put(typ+str(i),x,y,0,0,1,1,rand(.93,1.11))
    else:put('YardMid'+str(i%3),x,y,0,0,1.03,.99,rand(.89,1.23))
    if typ=='Fine':
     put('Jar',x+3.61,y-2.97,.052)
     if i==0:put('Wash',x+1.31,y+2.83,.061)
     if i==1:put('Trellis',x+2.3,y+2.53,.04)
     if i==2:put('Stand0',x-1.61,y+3.19,.03)
     if i==3:put('Jar',x+2.52,y-2.97,.052)
    if k%3==1 or j%3==1 or (typ=='Fine' and i<2):foliage(x-2.72,y+2.03,rand(.7,1.26))
  for j in range(28):
   y=35+10.2*j
   x=side*(11+rand(0,1.21)+(2.7 if j%8 in (0,1) else 0));a=-side*pi/2
   if j%6!=3:put('Frontage'+str(rng.randrange(5)),x,y,.02,a,1,1,rand(.87,1.17))
   else:
    lane(side*8,y,side*21,y,5)
    put('Stand1',x,y-3.15,0,a)
   if key=='market' and j in (2,6,12):cart(side*2.1,y,pi if side==1 else 0)
   if j%4==1:foliage(x-3*side,y+5,rand(.62,1.04))
   if j%3==1:put('Stand'+str(j%2),x-side*2.26,y,.05,a)
   if j%3==0:put('Telegraph',side*8.3,31+32*(j//3),.01,pi/2)
   if j%2:
    for m in range(4):put('Weeds',side*10.1,y+rand(-4,4),.08,rand(0,5))
  for k in range(18):
   foliage(side*(83+13*k),22,rand(.83,1.37))
   foliage(side*(74+13*k),-19,rand(.71,1.3))
  for k in range(127):put('Weeds',side*rand(22,240),rand(-14,-10),.02,rand(0,6.27))
  for j in range(3):lane(side*21,26+j*31,side*310,26+j*31,2.79)
  for j in range(20):put('Stone',side*8.75,29+j*12,.01,0,.29,11.93,.19)
  people(5.1*side,7.7*side,38,210,32)
  people(8*side,9*side,32,123,13)
  for i in range(3):cycle(side*3.74,39+42*i,pi if side==1 else 0,2.88)
  cart(side*1.65,69 if side==1 else 107,pi if side==1 else 0)
  for j in range(25):
   x=side*(18+23*j)
   for m in range(7):put('YardFar',x,525+28*m)
 lane(0,0,0,780,17.5)
 lane(-406,20,406,20,9)
def cycle(x,y,a,v):
 for name,z,dy in [('Bicycle',.158,0),('Wheel',.508,-.54),('Wheel',.508,.55),('Rider',.158,0)]:
  put(name,x-sin(a)*dy,y+cos(a)*dy,z,a,1,1,1,v)
def cart(x,y,a=0):
 put('Handcart',x,y,.155,a,1,1,1,.92)
 put('Citizen1',x-1.76*sin(a),y+1.76*cos(a),.16,a,1,1,1,.92)
 for k in (-1,1):put('Wheel',x+.618*k*cos(a),y+.618*k*sin(a),.607,a,1,1.31,1.31,.92)
def main(key):
 w,d,h,g,r=spec[key]
 paired(w,h)
 put('Base_'+key)
 put('Name_'+key,0,-d/2-.193,(r+h)/2-.91,0,.95,.94,.90)
 if key!='north':
  put('EastHall' if key in ('east','chao') else 'OldHall',0,0,h,0,{'west':1.015,'chao':1.05,'anding':1.02,'east':1,'fucheng':.972}[key],1,1)
 for k in [-1,1]:
  for i in range(33 if key=="chao" else 7):
   x=rand(3.9,w/2-1)
   put('Weeds',k*x,-d/2+.51,h+.83,rand(0,6),1,1,rand(.52,1.14))
 lane(0,-24,0,20,8)
def level(y):
 railrow(y)
 for k in [-1,1]:
  put('Barrier'+str(int(k==1)),k*7.43,y-3)
  for i in range(8):put('Fence1',k*(8.2+i*4.74)-(4.74 if k<0 else 0),y-3)
  for i in range(8):put('Fence0',k*(9.1+i*4.74)-(4.74 if k<0 else 0),y+3.5)
 put('Booth',12,y-5)
def eastern(key):
 waterbank(-119,33)
 neighbourhood(key);main(key)
 level(-32)
 if key=='east':
  crossing(-119,15,0,44);lane(0,-459,0,-21,14)
  for k in (-1,1):
   for j in range(11):foliage(k*(52+j*14),rand(-87,-67),rand(.9,1.53))
  people(-6,-3,-92,-29,12)
  people(4,6,-93,-32,9)
 else:
  put('Stone',0,-79,0,0,37,22,12)
  put('ArrowHouse',0,-79,12,0,.97,1,.95)
  lane(0,-24,0,-48,13);lane(0,-45,36,-49,13)
  lane(36,-49,36,-95,13);lane(36,-95,0,-107,13)
  crossing(-119,15,0,42)
  put('Coach',19,-48,.15,-1.43,1,1,1,.74)
  people(4,18,-48,-42,14,pi/2)
  for j in range(9):put('Weeds',rand(-14,14),-70,11.83,0,1,1,1.24)
 for i in range(10):
  y=-47+4*i
  put('Citizen'+str(i%3),-2.14,y,.154,0,1,1,1,1.17)
  put('Citizen'+str((i+1)%3),2.12,y+7,.154,pi,1,1,1,.94)
 cycle(-1.24,-39,0,3.23);cycle(-1.24,-24,0,3.16)
 cart(.47,-17,pi)
 for sign in (-1,1):
  for i in range(90):put('Weeds',sign*rand(10,82),rand(-44,-15),0,rand(0,6.28))
 flock(-36,3,26,7,11)
stages={'chao':lambda:eastern('chao'),'east':lambda:eastern('east')}

def intact(width,depth,h,side,empty=False):
 # Join the half-round outer end to the straight cheeks, with access only on the documented side.
 for k in [-1,1]:
  x=k*width
  spans=[(-12,-18),(-34,-depth+13)] if side==k or depth==78 else [(-12,-depth+13)]
  if depth>100:spans=[(-49,-depth+13)]
  if (k==side or depth==78) and depth<100:
   put('Foot5',x,-26,0,k*pi/2,1,1,h/11.4)
   if k==side:put('SmallGate',x,-26,h,k*pi/2,1,.74,.82)
  for a,b in spans:
   band('Stone',x,a,x,b,6,0,h)
   for j in [-1,1]:band('Stone',x+j*2.7,a,x+j*2.7,b,.65,h,.91)
  for i in range(28):
   def pt(j):
    a=j*pi/56
    return cos(a),sin(a)
   def edge(j,r):
    c,s=pt(j)
    return k*(width-13+r*c),-depth+13-r*s
   for rin,rout,z,H in [(10,16,0,h),(9.9,16.1,h,.24),(10.1,10.63,h+.24,.73),(15.37,15.9,h+.24,.79)]:
    pts=[edge(j,r) for j,r in [(i,rin),(i,rout),(i+1,rout),(i+1,rin)]]
    emit([(x,y,e) for e in (z,z+H) for x,y in pts],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],'brick' if H!=.24 else 'grey')
  band('Stone',k*(width-13),-depth,k*9,-depth,6,0,h)
  band('Stone',k*(width-13),-depth-2.78,k*9,-depth-2.78,.55,h,1)
 put('Stone',0,-depth,0,0,38,22,h)
 put('Stone',0,-depth,h,0,38.3,22.4,.24)
 if empty and depth<100:
  for k in [-1,1]:put('Stone',0,-depth+k*10.52,h,.0,37.8,.68,1.01)
  for i in range(128):put('Weeds',rand(-18,18),-depth+rand(-10,10),h+.24)
 elif not empty:put('ArrowHouse',0,-depth-2,h+.22,0,.965,.937,.94)

def northern(key):
 deep=key=='north'
 back=-176 if deep else -126
 depth=121 if deep else 79
 waterbank(back,34)
 neighbourhood(key);main(key)
 if deep:
  intact(34,depth,12.6,-1,True)
  put('ArrowHouse',0,-depth-2,12.84)
 else:
  put('Stone',0,-depth,0,0,37.6,24,12)
  put('ArrowHouse',0,-depth-3,12,0,.967,1,.953)
  for k in [-1,1]:
   for j in range(6):
    p=(k*(15+3*j),-depth+j*j*.37);q=(k*(18+3*j),-depth+(j+1)**2*.37)
    a=atan2(q[1]-p[1],q[0]-p[0])
    put('Stone',(p[0]+q[0])/2,(p[1]+q[1])/2,0,a,dist(p,q)+1.2,5,11.8-.68*j)
   put('Stone',k*32,-depth+16,.02,0,4.3,8,4.2)
 level(-24)
 put('Shrine',0,-depth+24,.02,pi)
 for sign in [-1,1]:
  for j in range(6):put('Jar',sign*(7+j),-depth+33,.03)
  for j in range(28):put('Weeds',sign*rand(17,28),-depth+rand(17,31))

 if not deep:
  cart(1,-19,0)
  cycle(-2,-32,0,2.81)
  for k in [-1,1]:
   people(k*2.06,k*2.69,-23,11,7)
   for i in range(40):put('Weeds',k*rand(9,57),rand(-54,-29))
   for j in range(3):put('Stand1',k*(24+6*j),-41,.04)
 else:
  for k in [-1,1]:
   for j in range(3):
    put('Stand0',k*11,-69+j*5,.05,pi/2)
    people(k*8,k*10,-72,-57,6)
 for j in range(185):
  x=rand(24,108)*rng.choice([-1,1])
  put('Weeds',x,rand(back+19,back+27),.02,rand(0,6),1,1,rand(.56,1.87))
 for k in [-1,1]:
  for j in range(35):foliage(k*rand(63,325),rand(back+21,-36))
  for i in range(9):put('Telegraph',k*(21+32*i),back+24)
  for i in range(7):put('Frontage'+str(i%5),k*(19+10.7*i),back-29,0,pi)
 crossing(back,14,0,39)
 lane(0,back-340,0,back+24,12)
 sx=53 if deep else -51
 lane(0,back+24,sx,back+28,12)
 lane(sx,back+28,sx,-30,13);lane(sx,-30,0,-24,12)
 people(sx-2,sx+2,back+34,-40,21)
 people(-5,-3,back-41,back+13,8)
 put('Coach',1,back+24,.14,-pi/2 if deep else pi/2,1,1,1,2.65)
 cycle(-4,back-35,0,2.6)
 for k in (-1,1):
  for j in range(12):put('Weeds',k*(12+4*j),back+18,.19,0,2,2,1.3)
 flock(-25,-depth-11,34,7,8)
def western(key):
 west=key in ('west','xizhi')
 waterbank(-135,31);neighbourhood(key);main('west' if west else 'fucheng')
 intact(39 if west else 36,78 if west else 68,10.97,1 if west else -1,not west)
 crossing(-135,16,0,40)
 side=1 if west else -1
 lane(0,-336,0,-106,14)
 lane(0,-106,56*side,-86,12)
 lane(56*side,-86,56*side,-26,12)
 lane(56*side,-26,0,-26,11)
 cart(-.75,-19,0)
 if west:
  # The line crosses the barbican. Mark the street mouth separately as seen in P016.
  for i in range(-16,17):put('Track',20*i,-26)
  for k in [-1,1]:
   put('Barrier'+str(int(k==1)),k*6.7,26)
   for j in range(5):put('Fence1',k*(7.6+4.74*j)-(4.74 if k<0 else 0),26)
  put('Booth',-10,27)
  for j in range(3):
   put('Frontage'+str(j),47,-43-j*10.3,0,pi/2,.96,.64,.72)
  for i in range(3):put('Telegraph',62,-90+32*i,0,pi/2)
  for j in range(42):put('Weeds',rand(-29,29),rand(-62,-44),.07)
  for i in range(2):put('Stand'+str(i),47,-43-i*14,.04,pi/2)

 else:
  for j in range(4):
   put('Stand0',-13+j*6,-35,0)
   people(-16,16,-33,-29,3,pi/2)
   for k in range(2):
    put('Weeds',rand(18,30),rand(-39,-18),.04)
   for k in range(9):put('Jar',-21+j*2,-18+k*1.03,.08)

 for k in [-1,1]:
  for j in range(17):foliage(k*rand(71,280),rand(-110,-47))
  people(k*1.96,k*2.37,-26,16,7)
  for i in range(13):put('Frontage'+str(rng.randrange(5)),k*(19+10.2*i),-166,0,pi)
  for j in range(5):put('Telegraph',k*(12+32*j),-109)
 people(52*side,56*side,-84,-37,13)
 people(10*side,32*side,-26,-22,6,pi/2)
 cycle(1.1,33,pi,2.62);cycle(-.9,-11,0,3.9)
 flock(-24,12,27,6,9)
stages.update({k:lambda k=k:northern(k) for k in ['anding','north']})
stages.update({k:lambda k=k:western(k) for k in ['xizhi','west','fucheng','market']})

def dongbian():
 # Inner SE corner at (0,0). The outer north wall returns to the inner east wall.
 put('Corner')
 row(-820,-102.3,0);row(-85.7,-20,0)
 row(20,85.7,0,pi/2);row(102.3,805,0,pi/2)
 put('RailArch',-94,0,0)
 put('RailArch',0,94,0,pi/2)
 field(-446,495,1052,1158)
 field(117,-704,2140,1172)
 river(99,-118,99,1075,38.2)
 river(-951,-101,80,-101,34.2)
 river(118,76,1189,76,26)
 field(654,-27.5,1072,181);field(654,582,1072,986)
 put('Stone',80,497,-2.91,0,1,1162,3.16)
 put('Stone',118,-27.5,-2.91,0,1,181,3.16)
 put('Stone',118,589,-2.91,0,1,1000,3.16)
 for y in (-84,-118):put('Stone',-433,y,-2.91,0,1026,1,3.16)
 for y in (63,89):put('Stone',655,y,-2.91,0,1074,1,3.19)
 # Circle tangent to both approaches through the inner southeast corner.
 for i in range(33):
  put('Track',-211-20*i,-37)
  put('Track',37,211+20*i,0,pi/2)
  if i<16:put('Telegraph',37,203+i*32,0,pi/2)
 for i in range(64):
  a=(i+.5)*pi/128
  put('Track',-201+238*sin(a),201-238*cos(a),0,a,.295,1,1)
  if 15<i<48:
   band('Stone',-201+222*sin(a-.0127),201-222*cos(a-.0127),-201+222*sin(a+.0127),201-222*cos(a+.0127),1.2,0,3.46)
 for i in range(48):
  x=rand(-502,-135)
  foliage(x,rand(22,44))
  foliage(rand(-63,-21),-x)
 for i in range(48):foliage(rand(-520,-122),rand(-80,-55))
 for i in range(19):foliage(57+i%4*3,132+i*11)
 for i in range(145):
  put('Weeds',rand(52,79),rand(-84,157),.02,rand(0,6.28))
  put('Weeds',rand(123,270),rand(-34,12),.03,rand(0,6.28))
  put('Weeds',rand(-170,-20),rand(-46,-12),.05,rand(0,6.28))
 roofscape(-541,-73,78,692)
 roofscape(-530,61,-472,-149,27,False)
 roofscape(138,637,139,543,29,False)
 # Single span at the western watergate, per the Dongbianmen photo essay.
 row(-79,-8,-25,pi,0,5.8,.57,False)
 row(-152.59,-118,-25,pi,0,5.8,.57,False);row(-670,-167.4,-25,pi,0,5.8,.57,False)
 put('Watergate',99,25)
 put('Stone',15,25,5.81,0,10.51,10.78,5.77)
 for i in range(2):
  for j in range(4):put('Stone',12+2*j,30.42,6.77+2.18*i,0,.88,.16,1.12)
 put('SmallEast',160,25,0,pi)
 put('Name_corner',160,32.64,4.95,pi,.69,.74,.49)
 put('SmallEastArrow',160,43,0,pi)
 # Semi-circular barbican with a break for the outer gate.
 for k in [-1,1]:
  for j in range(18):
   def pos(v,r):
    a=v*1.096/18
    return 160+k*r*cos(a),32.42+r*sin(a)
   for a,b,z,h in [(11.9,15.54,0,5.81),(11.87,12.35,5.81,.75),(15.08,15.58,5.81,.99)]:
    pts=[pos(j,a),pos(j,b),pos(j+1,b),pos(j+1,a)]
    emit([(x,y,t) for t in [z,z+h] for x,y in pts],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],'brick')
 lane(160,132,160,0,7)
 lane(160,0,127,-53,7)
 lane(127,-53,151,-198,7)
 for i in range(2):
  for j in range(4):
   put('Frontage'+str((i+j)%5),34+j*10.33,3-i*26,0,pi*i,1,.87,.85)
   put('Stand1',36+j*10.33,-1-i*17,0,pi*i)
  foliage(36+i*32,-9)
 lane(29,-10,73,-10,9)
 people(30,72,-12,-6,10,pi/2)
 for i in range(26):
  foliage(18+rand(0,21),40+i*20,.89)
  foliage(74,60+i*17,.87)
  if i<9:foliage(66,rand(-67,-39),.83)
 for i in range(10):
  foliage(rand(131,143),rand(-17,12),.83)
  foliage(125+rand(0,12),rand(36,61),.9)
  foliage(192+rand(0,16),rand(36,60),1.13)
 for i in range(7):
  put('Frontage'+str(i%5),165+i*10.28,-39,0,pi,1,.81,.82)
  foliage(157+i*11,-27)
 for j in range(18):put('Weeds',rand(54,73),rand(-48,-39),.02)
 for i in range(4):
  put('YardMid'+str(i%3),42+i*23,-153,0,0,1,1,.96)
  foliage(54+i*23,-136)
 for j in range(15):
  put('Telegraph',183+j*32,10)
  put('Weeds',rand(5,76),rand(-73,-39),.12,0,2.5,2.6,1.2)
 for j in range(5):
  put('Jar',179+j,8.5,.04)
 for i in range(16):put('Weeds',rand(165,216),rand(31,38),.08)

 for i in range(22):
  put('YardMid'+str(i%3),184+i*22,-164,0,0,.96,.94,.83)
  put('YardMid'+str(i%3),179+i*22,-133,0,0,1,1,1)
  foliage(165+i*22,-110)
 for i in range(15):
  put('YardMid'+str(i%3),166+i*22,-65,0,pi)
  if i%3:put('Frontage'+str(i%5),176+i*11.4,-18,0,0,.92,.84,.85)
  foliage(180+i*15,-44)
 for i in range(18):put('Frontage'+str(i%5),64.5,129+i*10.48,0,-pi/2,.96,.75,.85)
 for i in range(10):
  put('Weeds',122+i*2,54+rand(0,7))
  put('Stand0',169+6*i,8,0,.13)
  people(174,225,-3,2,2,pi/2)
 for i in range(26):
  put('Weeds',rand(-82,44),rand(-82,-52),.1,0,2,1.6,1.92)
  if i%3==0:foliage(rand(38,57),rand(-64,-48),.84)
 # Datong Bridge spans three arches. The bridge elevation is interpretive.
 for i in range(4):put('Stone',160,63.1+i*8.6,-2.88,0,11.9,1.16,3.05)
 for i in range(3):
  y=67.4+i*8.61;first=len(verts)
  for j in range(26):
   ab=[pi*j/26,pi*(j+1)/26]
   pts=[(3.76*cos(t),z) for t in ab for z in (-2.86+2.61*sin(t),.14)]
   emit([(x,y,z) for y in (-5.61,5.61) for x,z in pts],[(0,1,3,2),(4,6,7,5),(0,2,6,4),(1,5,7,3)],'grey')
  spin(first,pi/2,160,y)
 put('Road',160,76,-.035,0,11.4,28.57,.29)
 for k in (-1,1):
  x=160+k*5.4
  put('Stone',x,76,.22,0,.45,28.51,.73)
  for i in range(14):put('Stone',x,62.63+i*2.057,.21,0,.57,.57,1.11)
  people(160+k,160+1.47*k,8,100,10)
  for j in range(5):put('Frontage'+str(j),160+k*14,100+j*10.1,0,-k*pi/2,1,.7,1)
 for i in range(12):
  put('Frontage'+str(i%5),224+i*10.7,7,0,pi,1,.8,.87)
  foliage(217+i*11,52)
 for i in range(28):foliage(rand(224,487),rand(-91,-21))
 for i in range(10):foliage(132+rand(-6,5),98+13*i)
 lane(159,1,446,-4,10)
 flock(-33,22,38,7.4,11)
stages['corner']=dongbian
