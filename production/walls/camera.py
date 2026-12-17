# Map local coordinates are right-handed, Z up. Gate sets face -Y. Millimetres on a 36 mm gate.
from math import *
shots=[('city',5,'北京城'),('east',6,'东直门'),('corner',12,'东南角楼'),('wall',5,'内城南墙'),('chong',5,'崇文门'),('front',6,'正阳门'),('west',6,'西直门'),('north',5,'德胜门'),('south',5,'永定门'),('return',5,'北京城')]
def lerp(a,b,u):return tuple(x+(y-x)*u for x,y in zip(a,b))
def pose(name,u):
 t=u*.67+.33*u*u*(3-2*u)
 def cam(a,b,c,d,l):return (lerp(a,b,t),lerp(c,d,t),l)
 if name=='city':return cam((-1950,-9270,11200),(-1290,-7360,8590),(-20,340,0),(0,-233,0),31)
 if name=='east':return cam((-27,-83,6),(9,-67,15),(1,0,13.9),(0,0,16),31)
 if name=='corner':
  # Unbroken arc from the eastern moat past the corner onto the south curtain.
  a=radians(19-112*t)
  r=132-66*sin(t*pi*.78)
  x,y=r*cos(a),r*sin(a)
  z=-.82+44.5*(.5-.5*cos(t*pi))+.3*sin(pi*u)
  look=(-2-61*t**5,2.5+5*(1-t),9+8.8*sin(t*pi)+2*t)
  return (x,y,z),look,33+5*cos(t*pi)
 if name=='wall':return cam((53,-13.4,8.6),(-14,-14.3,18.2),(-1,-7.1,10.9),(-66,-7.3,12.7),33)
 if name=='chong':return cam((-66,-76,24),(-26,-43,46),(-11,0,13),(3,8,14),32)
 if name=='front':return cam((116,-278,56),(47,-293,79),(1,-115,13),(0,-124,12),35)
 if name=='west':
  a=radians(-53+51*t);return (163*sin(a),-33-163*cos(a),56+26*t),(0,-32,9),39
 if name=='north':return cam((34,-186,1.1),(23,-176,16),(0,-126,11),(0,-126,14),21.5)
 if name=='south':return cam((-24,-140,21),(-5,-48,54),(0,-9,10),(1,47,7),32)
 if name=='return':return cam((1040,-7360,7830),(60,-5790,13740),(0,10,0),(0,520,0),31)
 raise KeyError(name)
