"""Ancillary modules outside the Qianmen film set. Rebuilt at low and high resolution."""
import os,sys;sys.path.insert(0,os.path.dirname(__file__))
from kit import *
# East gate and the five-bay family. Heights of the timberwork are placeholders.
timber(34,20,22,5)
def rename(old,name):
 o=assets.pop(old);o.name=name;o.data.name=name;assets[name]=o
rename('Timber','Hall5')
def small():
 box(0,0,0,11.7,8.4,.38,'stone')
 box(0,0,.35,10.8,7.5,3.9,'brick')
 for k in [-1,1]:
  for j in [-1,0,1]:
   x=j*3.44
   box(x,k*3.82,.38,2.47,.19,3.1,'rouge')
   for i in range(4):
    box(x+.574*(i-1.5),k*3.934,1.68,.51,.073,1.46,'hollow')
   bracket(x,k*3.88,3.42,.89)
  for i in range(4):
   cyl((i-1.5)*3.44,k*4.11,.29,.19,3.8,'red')
  box(k*5.42,0,.37,.23,2.35,3.17,'lacquer')
 roof(0,0,4.29,13,10.6,2.55,.58)
 flush('SmallGate')
small()
def lookout(name,w,d,h,cols,rows):
 box(0,0,0,w,d,h*.72,'brick')
 for i in range(rows):
  height=h*(.088+.62*i/rows)
  for j in range(cols):
   x=(j-(cols-1)*.5)*(w*.82/(cols-1))
   box(x,-d*.5-.07,height,w/cols*.42,.22,h*.29/rows,'hollow')
   box(x,-d*.5-.14,height-.11,w/cols*.53,.36,.14,'grey')
  for sign in [-1,1]:
   for j in range(3 if rows==2 else 4):
    y=(j-(1 if rows==2 else 1.5))*d*.195
    box(sign*(w*.5+.055),y,height,.2,d*.098,h*.29/rows,'hollow')
 for sign in [-1,1]:
  for j in range(cols+2):bracket(w*((j+.5)/(cols+2)-.5),sign*d*.5,h*.72-.65,.74)
 if rows>2:
  box(0,d*.5,h*.18,w*.69,d*.54,h*.56,'brick')
  roof(0,0,h*.553,w+3,d+3,h*.22,.7)
  roof(0,d*.45,h*.66,w*.75,d*.77,h*.27,.52)
 roof(0,0,h*.729,w+3,d+3,h*.253,.7)
 flush(name)
lookout('OuterLookout',12,7,7,7,2)
lookout('Lookout',32,16,17,9,4)
lookout('BarbicanNorth',34,12,19.3,12,4)
lookout('SideTower',9,4.6,4.7,4,2)
# The three-bay commemorative towers on the southern half of the old city
timber(18,10,17.6,3)
rename('Timber','Hall3')
# Outer wall section families from Zhang Xiande, plate 47. Y<0 is outside in Blender.
def curtain(name,h,base,top):
 shift=(base-top)/2
 box(0,0,-.055,18,base,.55,'grey')
 # Side faces are separate so masonry remains in metre coordinates at each end.
 emit([(x,y,z) for z,w in [(.48,base),(h,top)] for x,y in [(-9,-w/2),(9,-w/2),(9,w/2),(-9,w/2)]],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],'brick')
 for side in [-1,1]:
  y=side*(top/2-.36)
  box(0,y,h,18,.74,.96,'brick')
  box(0,y,h+.96,18,.85,.085,'grey')
 for i in range(8):
  x=-7.875+i*2.25;y=.36-top/2
  for a in [-.473,.473]:box(x+a,y,h+1,.633,.74,.56,'brick2')
  box(x,y,h+1.55,1.66,.86,.159,'grey')
  box(x,y,h+1,1.56,.69,.18,'brick')
 flush(name)
for data in [('WallSouth',6.18,11.80,9.90),('WallEast',7.15,13.30,10.40),('WallWest',7.68,7.8,4.48),('WallShort',7.15,15,11)]:
 curtain(*data)

def farhouse(x,y,w,d,ht):
 # Open base. Four walls and two tiled planes.
 v=[(x+a*w,y+b*d,h) for a,b in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)] for h in [0,ht]]
 emit(v,[(0,2,3,1),(2,4,5,3),(4,6,7,5),(6,0,1,7)],'plaster')
 emit([v[i] for i in (1,3,5,7)]+[(x-w*.5,y,ht+d*.3),(x+w*.5,y,ht+d*.3)],[(0,1,5,4),(4,5,2,3),(0,4,3),(1,2,5)],'tile')
farhouse(0,9.7,18,8,3.68);farhouse(0,-10.12,17,6,2.86)
for side in [-1,1]:
 i0=len(verts)
 farhouse(0,0,11,5.65,3.05)
 for j in range(i0,len(verts)):
  u,v,h=verts[j];verts[j]=(side*6.44-v,-1.5+u,h)
flush('YardFar')
# Medium distance. Courtyard wall, ridgeline, openings, stone threshold.
for i in range(3):
 farhouse(0,9.7,18,8,3.68);farhouse(0,-10.12,17,6,2.86)
 for sign in [-1,1]:
  if not(i==1 and sign>0):
   j0=len(verts);farhouse(0,0,11,5.65,3.05)
   for j in range(j0,len(verts)):
    u,v,h=verts[j];verts[j]=(sign*6.44-v,-1.5+u,h)
  box(sign*9.7,0,0,.45,28,2.64,'brick')
  box(sign*6,-13.8,0,8,.4,2.57,'brick')
  for j in [1,2]:box(j*sign*3,5.64,1,1.78,.14,1.53,'wood')
 box(0,-13.79,0,3.91,.62,2.68,'lacquer')
 box(0,-13.81,2.68,4.63,2,.32,'tile')
 flush('YardMid'+str(i))
def shopfar():
 box(0,6,0,11.9,12,7.32,'plaster')
 deck(0,6,7.32,12.18,12.37,2.97,'tile',4)
 box(0,0,.2,11,.3,3.85,'wood')
 box(0,-1,3.4,11,2.3,.18,'linen')
 for x in [-4,-1.5,1.5,4]:box(x,0,4.86,1.88,.19,1.65,'glass')
 flush('StoreFar')
shopfar()
for k,i in enumerate(list(assets.keys())):
 assets[i].location=(k%4*54,k//4*56,0) if HIGH else (0,0,0)
if HIGH:
 bpy.ops.wm.save_as_mainfile(filepath=str(ARCH/'CityModules.blend'),compress=True)
else:
 bpy.ops.export_scene.gltf(filepath=str(WEB/'district.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_active_vertex_color_when_no_material=True,export_yup=True)
