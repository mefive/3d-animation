from set import *
# 24fps with two-bone limbs. Contact points drive the knees and elbows.
def ease(a,b,t):return a+(b-a)*t
def limb(a,b,lenA,lenB,forward):
 a=Vector(a);b=Vector(b);d=b-a
 dist=max(.001,d.length);d.normalize()
 axis=Vector(forward);axis-=d*axis.dot(d);axis.normalize()
 t=(lenA*lenA-lenB*lenB+dist*dist)/(2*dist)
 return a+d*t+axis*sqrt(max(0,lenA*lenA-t*t))
def actor_obj(name):
 o=place(name,0,0,g=traffic)
 o.rotation_mode='QUATERNION'
 return o
def key(o,f,p,r=None,length=None):
 o.location=p
 if f!=None:o.keyframe_insert(data_path='location',frame=f)
 if r!=None:
  if r.dot(o.rotation_quaternion)<0:r.negate()
  o.rotation_quaternion=r
  if f!=None:o.keyframe_insert(data_path='rotation_quaternion',frame=f)
 if length:
  o.scale.z=length
  if f!=None:o.keyframe_insert(data_path='scale',index=2,frame=f)
def rod(o,f,p,q):
 d=Vector(q)-Vector(p)
 key(o,f,p,Vector((0,0,1)).rotation_difference(d),d.length)
def rot(axis,a):return Matrix.Rotation(a,3,axis).to_quaternion()
class Person:
 def __init__(self,spec):
  self.spec=spec
  k,x,z,v,c,phase=spec
  self.torso=actor_obj('Person'+str(c))
  self.limbs=[[actor_obj(name) for name in ('Limb'+str(c),'Limb6','Hand','Limb'+str(7+c%3),'Limb'+str(7+c%3),'Shoe')] for j in range(2)]
  self.r=rot('Z',0 if v>0 else pi)
  if k:
   self.bike=actor_obj('Bicycle')
   if k==2:self.cart=actor_obj('Rickshaw')
   self.wheels=[actor_obj('Wheel') for j in range(3 if k==2 else 2)]
 def update(self,t,f):
  k,x,z,v,c,phase=self.spec
  origin=Vector((x,-z+v*t,.36))
  r=self.r
  def pt(x,y,z):return origin+r@Vector((x,y,z))
  walk=not k
  a=phase+t*(abs(v)*pi/.66 if walk else abs(v)*2*pi/5.4)
  hip=.923-.034*cos(a*2) if walk else .983
  u=pt(.018*sin(a) if walk else 0,0 if walk else -.122,hip)
  key(self.torso,f,u,r@rot('X',-.036 if walk else -.31)@rot('Z',.057*cos(a)))
  if k:
   key(self.bike,f,origin,r)
   if k==2:key(self.cart,f,origin,r)
   for o,(xx,yy) in zip(self.wheels,[(0,.55),(0,-.54)] if k==1 else [(0,.55),(-.635,-1.03),(.635,-1.03)]):
    theta=-t*abs(v)/.35
    key(o,f,pt(xx,yy,.35),r@rot('X',theta))
  for j,side in enumerate([-1,1]):
   p=a+pi*j
   upper,lower,hand,thigh,shin,shoe=self.limbs[j]
   shoulder=u+r@Vector((side*.175,0 if walk else .13,.427))
   wrist=pt(side*.24,-.25*cos(p)+.087,.861+.048*sin(p)) if walk else pt(side*.251,.306,1.052)
   elbow=limb(shoulder,wrist,.289,.268,r@Vector((side*.5,-1,-.8)))
   rod(upper,f,shoulder,elbow);rod(lower,f,elbow,wrist);key(hand,f,wrist,r)
   if walk:
    q=(p/(pi*2))%1
    y=.33-1.32*q if q<.5 else -.33*cos(2*pi*(q-.5))
    foot=pt(side*.10,y,.051+.13*max(0,-sin(p)))
   else:foot=pt(side*.138,.172*sin(p),.385+.172*cos(p))
   h=u+r@Vector((side*.094,0,0));knee=limb(h,foot,.468,.449,r@Vector((0,1,.26)))
   rod(thigh,f,h,knee);rod(shin,f,knee,foot);key(shoe,f,foot,r)
def cast():
 crowd=[]
 for i,spec in enumerate(actors):
  k,x,z,v,c,p=spec
  if z>467 or (not k and i%2==0) or (z<=268 and k):continue
  if z<=268 and v>0:continue
  # Keep the carriageway clear on the inner side of the arch.
  if k and z-v*21<200:continue
  if abs(x)>10.5 and min(z,z-v*21)<310 and max(z,z-v*21)>298:continue
  crowd.append(Person(spec))
 for j in range(12):
  # people on the bridge follow separate lanes
  k=(-1)**j
  crowd.append(Person((1 if j in [0,3,5,10] else 0,k*(6.5 if j in [0,3,5,10] else 10+j*.26),202+j*9,k*(3.86 if j in [0,3,5,10] else 1.24),j%6,j)))
 for j in range(30):
  k=(-1)**j
  crowd.append(Person((0,k*(32+12*sin(j)),39+j*3,.98*k,j%6,j)))
 for j in range(18):
  k=(-1)**j
  crowd.append(Person((0,k*(11.3+j*.18),44+j*6,.97*k,j%6,j)))
 return crowd
def trampos(t,side):
 z=334+6.18*t if side<0 else 507-4.74*t
 x,z,a=sample(1056-z)
 return (x*side,-z,.389),rot('Z',a*side+(pi if side<0 else 0))
