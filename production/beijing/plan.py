"""Shared metric layout. Z here is distance south of the main tower."""
from math import *
import random,json
from pathlib import Path
D=Path(__file__).resolve().parents[2]/'scenes/beijing/assets'
rng=random.Random(195107)
shops=[];yards=[];paths={}
for sign in [-1,1]:
 for i in range(29):
  z=298+12*i
  if abs(z-490)<13:continue
  if abs(z-409)<6 and sign<0:continue
  variant=2 if i==2 and sign==1 else rng.choice([0,1,3,4,5,1,3,5])
  shops.append([variant,sign*((21.4 if i<=1 else 16.1)+round(rng.random()*.58,2)),z,-sign*pi/2])
 for row in range(4):
  for j in range(17):
   z=299+22*j
   if abs(z-490)<23 or (j<2 and row==0):continue
   yards.append([rng.randrange(3),sign*(43+row*30),z,-sign*pi/2])
# Tram follows the mapped split. Radii are model assumptions. Station approaches widened to clear the main tower.
def track(x,z):
 if not points or hypot(x-points[-1][0],z-points[-1][1])>.01:
  points.append([x,z,0 if not points else points[-1][2]+hypot(x-points[-1][0],z-points[-1][1])])
def cubic(a,b,c,d):
 for i in range(51):
  t=i/50;u=1-t
  track(*[u*u*u*a[k]+3*t*u*u*b[k]+3*t*t*u*c[k]+t*t*t*d[k] for k in (0,1)])
points=[]
track(2.05,1056)
cubic((2.05,219),(2.05,185),(58.2,198),(58.2,148))
track(58.2,-48)
cubic((58.2,-48),(58.2,-102),(79,-111),(118,-147))
tracks=points
def sample(d):
 for (x,z,a),(u,v,b) in zip(points,points[1:]):
  if d<=b:
   q=(d-a)/(b-a)
   return x+(u-x)*q,z+(v-z)*q,atan2(x-u,z-v)
 return points[-1][0],points[-1][1],0
def route(s):
 return [sample(s*i/60) for i in range(61)]
actors=[]
for side in [-1,1]:
 for lane in [6.7,8.35,10.05]:
  for j in range(7):
   actors.append([1 if j%4 or lane!=8.35 else 2,side*lane,261+j*42+rng.uniform(0,16),side*(4.25 if lane==6.7 else 3.55),rng.randrange(6),rng.random()*pi])
 for lane in [11.68,13.72,14.65]:
  for j in range(23):
   z=274+j*12+rng.uniform(0,5)
   if abs(z-303.6)<3:continue
   actors.append([0,side*lane,z,(1.16 if lane==13.72 else -1.04)*side,rng.randrange(6),rng.random()*pi])
 for j in range(10):
  actors.append([0,side*7.7,220+6*j,side*1.24,rng.randrange(6),rng.random()*pi])
 for j in range(6):actors.append([1,side*5.94,201+j*9,side*3.65,rng.randrange(6),rng.random()*pi])
for a in actors:
 for i in (1,2,3,5):a[i]=round(a[i],5)
layout=dict(shops=shops,yards=yards,tracks=tracks,actors=actors)
if __name__=='__main__':
 (D/'plan.json').write_text(json.dumps(layout,separators=(',',':')))
