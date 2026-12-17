from math import *
# 24 fps. X along the wall, -Y outside. The outer gate in the bonus shot opens north.
shots=[('chao',10,'朝阳门'),('east',10,'东直门'),('anding',10,'安定门'),('north',10,'德胜门'),('xizhi',6,'西直门'),('west',4,'西直门'),('fucheng',5,'阜成门'),('market',5,'阜成门'),('corner',16,'东南角楼与东便门')]
def lerp(a,b,u):return tuple(x+(y-x)*u for x,y in zip(a,b))
def pose(name,u):
 t=.58*u+.42*u*u*(3-2*u)
 def cam(a,b,c,d,l,m=None):
  return lerp(a,b,t),lerp(c,d,t),l+((m or l)-l)*t
 if name=='chao':
  return cam((-1,-28,7.4),(-24,-65,15),(0,-14,7.5),(0,0,15),40,27)
 if name=='east':
  return cam((33,-90,5),(-9,-68,20),(3,-5,13.7),(-2,1,14.7),36,32)
 if name=='anding':
  return cam((-71,-145,81),(-78,-55,34),(1,-20,2),(0,-8,13),37,34)
 if name=='north':
  a=radians(43-56*t)
  return (128*sin(a),-121-(86-16*t)*cos(a),3.8+38*t*t),(7-12*t,-125+19*t,13+t*3),34-5*t
 if name=='xizhi':
  return cam((6,113,7),(-3,69,4.9),(1,2,12.7),(0,0,14.3),43,31)
 if name=='west':
  return cam((126,-127,46),(119,-86,60),(0,-39,10),(0,-31,9),41)
 if name=='fucheng':
  return cam((-18,-54,19),(11,-49,17),(0,-4,16),(0,-3,16),23)
 if name=='market':
  return cam((-6,26,21),(10,66,35),(2,114,0),(31,118,1),35,34)
 if name=='corner':
  # Dolly on an open spline, bolting the look-at track to the two buildings.
  def spline(knots):
   v=t*(len(knots)-1)
   i=min(int(v),len(knots)-2);q=v-i
   a,b,c,d=[knots[min(max(0,j),len(knots)-1)] for j in [i-1,i,i+1,i+2]]
   return tuple(.5*(2*y+q*(z-x+q*(2*x-5*y+4*z-w+q*(3*(y-z)+w-x)))) for x,y,z,w in zip(a,b,c,d))
  eye=spline([(-10,-89,7),(9,-91,21),(49,-107,43),(92,-136,59),(142,-117,54),(193,-75,47),(225,-17,39),(215,43,29),(186,87,21)])
  look=spline([(0,0,15),(0,0,14),(9,0,11),(76,12,8),(123,17,6),(152,22,6),(159,27,6),(160,28,6),(160,33,6)])
  lens=spline([(36,),(32,),(27,),(22,),(26,),(34,),(36,),(37,),(37,)])[0]
  return eye,look,lens
 raise KeyError(name)
