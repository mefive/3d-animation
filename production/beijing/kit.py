"""Blender scene kit. Metres, +Y north, +Z up. Facades look south."""
import bpy, math, random, sys, os, json
from math import pi,cos,sin,sqrt
from mathutils import Vector,Matrix
from pathlib import Path
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
ARCH=HERE/'models'
WEB=ROOT/'scenes/beijing/assets'
HIGH='--low' not in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
s=bpy.context.scene
s.unit_settings.system='METRIC'
palette=dict(brick='696964',brick2='575957',grey='86837a',tile='424849',rim='36574a',wood='623e29',rouge='87382a',red='a63924',lacquer='562821',old='40342a',stone='baa98c',lime='d8c9ab',ivory='efe1c1',ochre='ac7938',gold='c99745',ink='1c2120',hollow='100f0e',jade='265347',azure='2b4c57',teal='457466',green='354b3c',glass='34474a',iron='313436',steel='838884',linen='cdb893',umber='864b32',rubber='262523',road='78736a',skin='ac7552',coat='445261',indigo='303947',sand='a39980',plaster='b5a991',light='f9d493',dust='9b907c',water='456c66',leaf='596739')
def col(c):
 c=palette.get(c,c)
 return tuple(((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4])+(1,)
materials={}
def mat(c):
 if c in materials:return materials[c]
 m=bpy.data.materials.new(c);materials[c]=m;m.use_nodes=True;m.diffuse_color=col(c)
 nt=m.node_tree;nodes=nt.nodes
 bs=nodes.get('Principled BSDF');bc=bs.inputs['Base Color'];bc.default_value=col(c)
 bs.inputs['Roughness'].default_value=.68
 if c in ('steel','iron','gold','glass'):
  bs.inputs['Metallic'].default_value=.65 if c!='glass' else .29
  bs.inputs['Roughness'].default_value=.26 if c!='glass' else .18
 if c=='light':
  bs.inputs['Emission Color'].default_value=col(c);bs.inputs['Emission Strength'].default_value=2
 def new(typ,x,y=0,**params):
  n=nodes.new('ShaderNode'+typ);n.location=(x,y)
  for k,v in params.items():n.inputs[k].default_value=v
  return n
 def link(a,b):nt.links.new(a,b)
 if c in ('brick','brick2','tile','rim','stone','lime','wood','red','rouge','road','linen','plaster','grey','dust','water','old','sand','leaf'):
  coords=new('TexCoord',-1380).outputs['Object']
  broad=new('TexNoise',-1020,340,Scale=.79,Detail=6,Roughness=.76)
  fine=new('TexNoise',-1000,-150,Scale=22 if c!='road' else 56,Detail=4,Roughness=.71)
  for n in [broad,fine]:link(coords,n.inputs['Vector'])
  noise=new('MixRGB',-670,250,Fac=.43);link(broad.outputs['Fac'],noise.inputs[1]);link(fine.outputs['Fac'],noise.inputs[2])
  ramp=new('ValToRGB',-450,230);a,b=ramp.color_ramp.elements
  a.position=.29;b.position=.72
  a.color=tuple(v*.43 for v in col(c)[:3])+(1,);b.color=tuple(v*1.47 for v in col(c)[:3])+(1,)
  link(noise.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],bc)
  bump=new('Bump',-165,-250,Strength=.36,Distance=.028 if c!='water' else .13)
  link(fine.outputs['Fac'],bump.inputs['Height'])
  if c in ('brick','brick2'):
   split=new('SeparateXYZ',-1130,-680);link(coords,split.inputs[0])
   add=new('Math',-920,-680);add.operation='ADD'
   for i in [0,1]:link(split.outputs[i],add.inputs[i])
   uv=new('CombineXYZ',-730,-660);link(add.outputs[0],uv.inputs[0]);link(split.outputs[2],uv.inputs[1])
   brick=new('TexBrick',-520,-560,Scale=1.,**{'Mortar Size':.005,'Mortar Smooth':.012,'Brick Width':.47,'Row Height':.139})
   brick.offset=.5;brick.offset_frequency=2
   link(uv.outputs[0],brick.inputs['Vector'])
   for k,f in [('Color1',.76),('Color2',1.14),('Mortar',1.52)]:brick.inputs[k].default_value=(f,f*.99,f*.97,1)
   mix=new('MixRGB',-135,200,Fac=1);mix.blend_type='MULTIPLY'
   link(ramp.outputs[0],mix.inputs[1]);link(brick.outputs[0],mix.inputs[2]);link(mix.outputs[0],bc)
   groove=new('Bump',-80,-600,Strength=.45,Distance=.015);groove.invert=True
   link(brick.outputs['Fac'],groove.inputs['Height']);link(groove.outputs[0],bump.inputs['Normal'])
  link(bump.outputs[0],bs.inputs['Normal'])
  if c=='water':bs.inputs['Roughness'].default_value=.23
 return m
verts=[];faces=[];colors=[];assets={}
def emit(vs,fs,c):
 base=len(verts);verts.extend(vs)
 for f in fs:
  faces.append(tuple(base+i for i in f));colors.append(c)
def flush(name):
 me=bpy.data.meshes.new(name)
 me.from_pydata(verts,[],faces);me.update()
 ob=bpy.data.objects.new(name,me);s.collection.objects.link(ob)
 if HIGH:
  ids={}
  for c in dict.fromkeys(colors):ids[c]=len(ids);me.materials.append(mat(c))
  me.polygons.foreach_set('material_index',[ids[c] for c in colors])
 else:
  attr=me.color_attributes.new(name='Color',domain='POINT',type='BYTE_COLOR')
  lut={k:col(k) for k in set(colors)}
  vals=[0.]*(4*len(verts))
  for f,c in zip(faces,colors):
   val=lut[c]
   for j in f:vals[4*j:4*j+4]=val
  attr.data.foreach_set('color',vals)
 assets[name]=ob
 verts.clear();faces.clear();colors.clear()
 return ob
def box(x,y,z,w,d,h,c,a=0):
 # z is bottom
 xx=w/2;yy=d/2;ca=cos(a);sa=sin(a)
 emit([(x+u*ca-v*sa,y+u*sa+v*ca,z+k) for k in (0,h) for u,v in ((-xx,-yy),(xx,-yy),(xx,yy),(-xx,yy))],
 [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
def beam(a,b,r,c,n=8,end=None):
 a,b=Vector(a),Vector(b)
 w=(b-a).normalized()
 if not w.length:return
 u=w.orthogonal().normalized();v=w.cross(u)
 vs=[tuple(p+(u*cos(i*2*pi/n)+v*sin(i*2*pi/n))*rad) for p,rad in ((a,r),(b,r if end==None else end)) for i in range(n)]
 emit(vs,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],c)
def cyl(x,y,z,r,h,c,n=12,end=None):beam((x,y,z),(x,y,z+h),r,c,n,end)
def ball(x,y,z,rx,ry,rz,c,n=10,rows=7):
 vs=[]
 for i in range(rows+1):
  a=pi*(i/rows-.5)
  vs.extend((x+rx*cos(a)*cos(j*2*pi/n),y+ry*cos(a)*sin(j*2*pi/n),z+rz*sin(a)) for j in range(n))
 emit(vs,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(rows) for j in range(n)],c)
def arch(x,y,z,r,thick,depth,c,sweep=pi,n=24):
 for i in range(n):
  a=(pi-sweep)*.5+sweep*i/n;b=a+sweep/n
  emit([(x+R*cos(t),Y,z+R*sin(t)) for Y in [y-depth*.5,y+depth*.5] for R,t in [(r,a),(r+thick,a),(r+thick,b),(r,b)]],
   [(0,1,2,3),(4,7,6,5),(1,5,6,2),(0,3,7,4),(0,4,5,1),(3,2,6,7)],c)
def deck(x,y,z,w,d,h,c,shrink):
 emit([(x+dx*(w/2-m),y+dy*(d/2-m),z+v) for v,m in [(0,0),(h,shrink)] for dx,dy in [(-1,-1),(1,-1),(1,1),(-1,1)]],
  [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],c)
def roof(x,y,z,w,d,h,top=.64,c='tile',border='rim',ribs=True):
 # Four ruled surfaces, concave profile, lifted hips. Tiles follow the roof pitch.
 def point(side,u,t):
  xx=u if side in (0,2) else (1 if side==1 else -1)
  yy=u if side in (1,3) else (-1 if side==0 else 1)
  k=max(0,(abs(u)-.66)/.34)
  return (x+xx*w/2*(1-(1-top)*t),y+yy*d/2*(1-t),z+h*(.49*t+.51*t*t+.17*k*k*(1-t)**2.8))
 for side in range(4):
  ns=max(10,round((w if side%2==0 else d)/(.25 if HIGH and ribs else .93)))
  levels=[0,.07,.2,.43,.67,.86,1]
  for i in range(ns):
   u=i*2/ns-1;v=(i+1)*2/ns-1
   for j,(l,r) in enumerate(zip(levels,levels[1:])):
    pts=[point(side,u,l),point(side,v,l),point(side,v,r),point(side,u,r)]
    if side>=2:pts.reverse()
    emit(pts,[(0,1,2,3)],c if j else border)
    if HIGH and ribs:
     beam(point(side,u,l),point(side,u,r),min(.062,h*.034),border if j==0 else c,6)
   a=point(side,u,0);b=point(side,v,0)
   beam(a,b,min(.14,h*.082),border,6)
   if HIGH and ribs:
    off=Vector((0,0,-.15))
    beam(Vector(a)+off,Vector(point(side,u,.39))+off,.076,'rouge',6)
   if i==0:
    for l,r in zip(levels,levels[1:]):beam(point(side,-1,l),point(side,-1,r),min(.19,h*.09),border,8)
  # Eave soffit
  for i in range(ns):
   a=point(side,i*2/ns-1,0);b=point(side,(i+1)*2/ns-1,0)
   emit([(a[0],a[1],a[2]-.12),(b[0],b[1],b[2]-.12),(x,y,z+.07)],[(0,2,1)] if side<2 else [(0,1,2)],'wood')
 if top:
  box(x,y,z+h-.15,w*top+.22,.42,.3,border)
  for sign in [-1,1]:
   u=x+sign*w*top/2
   beam((u-sign*.72,y,z+h),(u+sign*.18,y,z+h+.36),.21,border,9)
   ball(u,y,z+h+.28,.31,.26,.44,border)
def rail(x,y,z,w,c='lime',n=16):
 for i in range(n+1):
  u=x-w/2+i*w/n
  box(u,y,z,.22,.22,1.36,c)
  cyl(u,y,z+1.36,.18,.18,c,8,.09)
  if i<n:
   b=u+w/n/2
   box(b,y,z+.12,w/n,.15,.42,c)
   for a in (.61,1.04):box(b,y,z+a,w/n,.17,.1,c)
   box(b,y,z+.65,.115,.14,.4,c)
def base(w,d,h,gap,rise,tablet=True,parapet=True):
 # Real walk-through arch, radiating voussoirs and continuous tunnel lining.
 r=gap/2;spring=rise-r
 for side in [-1,1]:
  left=(w+gap)*.25*side
  box(left,0,0,(w-gap)*.5,d,h,'brick')
  box(left,0,0,(w-gap)*.5,d+.26,.92,'grey')
  for sign in [-1,1]:
   yy=sign*(d/2+.05)
   box(side*(w/2-.45),yy,0,.75,.33,h,'brick2')
   box(side*(r+.52),yy,0,1.04,.31,spring,'grey')
   for j in range(5):
    box(side*(r+.09+j*.2),yy,0,.175,.47,spring,'brick2')
   if side<0:continue
   for j in range(5):
    arch(0,yy,spring,r+j*.205,.183,.48,'brick2' if j%2==0 else 'grey',n=36)
   for j in range(41):
    t=j*pi/40
    beam((r*cos(t),yy+sign*.257,spring+r*sin(t)),((r+1.02)*cos(t),yy+sign*.257,spring+(r+1.02)*sin(t)),.018,'stone' if tablet else '7d776b',4)
   if tablet:box(0,yy,rise+1.25,4.1,.39,1.13,'stone')
   if tablet:box(0,yy,rise+2.36,4.4,.5,.17,'lime')
 for i in range(36):
  a=pi*i/36;b=pi*(i+1)/36
  emit([(r*cos(t),Y,H) for Y in [-d/2,d/2] for t,H in [(a,spring+r*sin(a)),(b,spring+r*sin(b)),(b,h),(a,h)]],
    [(0,3,2,1),(4,5,6,7),(0,1,5,4)],'brick')
 box(0,0,h-.31,w+.52,d+.52,.39,'stone')
 if not parapet:return
 for sign in [-1,1]:
  box(0,sign*(d/2-.35),h,w,.76,1,'brick')
  box(0,sign*(d/2-.35),h+1,w+.11,.86,.16,'grey')
  box(sign*(w/2-.35),0,h,.76,d,1,'brick')
def bracket(x,y,z,scale):
 for k in range(3):
  r=scale*(.42+k*.23)
  box(x,y,z+k*scale*.22,r,scale*.96,scale*.18,'jade')
  box(x,y,z+k*scale*.22+.11,scale*.22,r*1.42,scale*.14,'azure')
  if k==2:box(x,y,z+k*scale*.22+.19,r,scale*.74,.10,'gold')
def windows(x,y,z,n,depth,step,k,axis=0):
 # Light wells interrupt facade masonry, not painted black marks.
 for i in range(n):
  u=(i-(n-1)/2)*step
  w=step*.42
  def add(xx,yy,zz,ww,dd,hh,color):
   if axis:box(x+yy,y+u+xx,zz,dd,ww,hh,color)
   else:box(x+u+xx,y+yy,zz,ww,dd,hh,color)
  add(0,0,z,w,.13,1.58,'hollow')
  for sign in [-1,1]:add(sign*w/2,depth*.26,z,.145,abs(depth)*.73,1.66,'brick2')
  add(0,depth*.3,z-.08,w+.21,abs(depth)*.74,.14,'grey')
  if k<2 and not axis:
   arch(x+u,y-.48,z+1.27,.98,.16,1.16,'lime',2.42,12)
   for sign in [-1,1]:
    add(sign*.98,-.42,z+1.56,.21,.96,.38,'stone')
    add(sign*.98,-.45,z+1.51,.29,1.06,.115,'lime')
def arrow():
 base(62,32,12,7.4,7.28)
 box(0,-16.9,11.43,51,3.7,.48,'stone')
 box(0,-18.6,11.87,51,.3,.14,'lime')
 for i in range(-10,11):
  beam((i*2.4,-16,9.1),(i*2.4,-18.3,11.53),.145,'grey',6)
 rail(0,-18.31,12,50.7,n=22)
 # Storeys with projecting lower window hoods.
 box(0,-3.64,12,43,18.8,15.52,'brick')
 box(0,9.5,12,33,9.25,15.32,'brick')
 for k,z in enumerate([13.48,16.65,20.24,24.75]):
  windows(0,-13.092,z,13,-.6,2.67,k)
  for sign in [-1,1]:windows(21.55*sign,-3.5,z,4,.64*sign,3,k,1)
  box(0,14.17,z-.12,33.2,.25,.2,'grey')
 for z in [22.33,27.11]:
  for i in range(-20,21):bracket(i,-13.43,z,.94)
  for j in range(-7,8):bracket(j*2,14.2,z,.94)
  box(0,-3.6,z+.6,44,20,.27,'rouge')
  box(0,-3.6,z+.87,44.83,20.73,.18,'jade')
 roof(0,-3.6,23.25,48,23.3,3.12,.69)
 roof(0,8.9,23.25,36.6,15,3.12,.62)
 roof(0,-3.6,28.28,47.2,23.5,6.37,.72)
 roof(0,8.9,28.3,36,14.55,5.16,.65)
 for i in range(9):
  box((i-4)*3.46,14.22,12.24,1.53,.24,5.8,'lacquer')
 for sign in [-1,1]:
  for j in range(46):
   box(sign*(33+j*.31),9,0,.37,5,12.1-j*.255,'grey')
   box(sign*(33+j*.31),6.8,12.1-j*.255,.32,.25,1,'brick')
   box(sign*(33+j*.31),11.2,12.1-j*.255,.32,.25,1,'brick')
  box(sign*30.95,9,0,4,5,12,'brick')
 flush('Arrow')
def timber(w,d,h,bays=7):
 for k,(basez,top,ww,dd) in enumerate([(0,.43,1,1),(.43,.75,.92,.92)]):
  height=(top-basez)*h;bottom=basez*h
  if k:
   box(0,0,bottom-.5,w,d,.7,'stone')
   for sign in [-1,1]:rail(0,sign*(d/2-.24),bottom,w,'rouge',bays*4)
  box(0,0,bottom,w*ww*.83,d*dd*.69,height,'rouge')
  gap=w*ww*.9/bays
  for sign in [-1,1]:
   for i in range(bays+1):
    x=(i-bays/2)*gap;y=sign*d*dd*.445
    cyl(x,y,bottom,.345,height,'red')
    cyl(x,y,bottom,.52,.48,'stone')
    if i<bays:
     for j in range(4):
      u=x+gap*(j+.5)/4
      box(u,sign*(d*dd*.347),bottom+.76,gap*.218,.12,height*.63,'lacquer')
      box(u,sign*(d*dd*.356),bottom+height*.35,gap*.196,.135,height*.36,'hollow')
      for m in range(3):box(u+gap*.057*(m-1),sign*(d*dd*.363),bottom+height*.35,.053,.08,height*.36,'wood')
     for j in range(3):bracket(x+j*gap/3,y,bottom+height-.99,1.16)
     box(x+gap/2,y,bottom+height-1.7,gap,.6,.64,'teal')
     box(x+gap/2,y,bottom+height-1.27,gap,.64,.11,'gold')
   for i in range(3):
    cyl(sign*w*ww*.45,d*dd*.22*(i-1),bottom,.33,height,'red')
  roof(0,0,bottom+height-.08,w*ww+4,d*dd+4,h*(.18 if k==0 else .23),.64)
 roof(0,0,h*.29,w+5,d+5,h*.2,.73)
 flush('Timber')
def gate():
 base(95,31.45,14.7,7,8.1)
 flush('Platform')
 timber(47,23.5,28.95)
def paifang():
 pos=[v*.32 for v in [-55,-37.5,-15,15,37.5,55]]
 heights=[8.83,10.75,13.15,13.15,10.75,8.83]
 for u,h in zip(pos,heights):
  box(u,0,0,1.32,2.42,1.12,'grey')
  box(u,0,1.12,1.2,1.97,.25,'lime')
  cyl(u,0,1.37,.345,h-1.37,'red',16)
  cyl(u,0,h,.43,.38,'ochre',10,.12)
  for sign in [-1,1]:
   box(u,sign*.51,1.37,.86,.43,1.26,'stone')
   ball(u,sign*.54,2.58,.43,.32,.45,'stone')
 for i in range(5):
  x=(pos[i]+pos[i+1])/2;w=pos[i+1]-pos[i]
  top=min(heights[i:i+2]);h=top-3.45
  for k in range(3):
   box(x,0,h+k*.83,w,.55,.48,'azure' if k%2 else 'jade')
   for sign in [-1,1]:
    for dy in [.065,.41]:box(x,sign*.287,h+k*.83+dy,w,.052,.052,'gold')
    for j in range(7):
     u=x+w*((j+.5)/7-.5)
     box(u,sign*.302,h+k*.83+.208,.47,.06,.12,'teal')
     if HIGH:ball(u,sign*.348,h+k*.83+.243,.105,.041,.094,'gold')
  for j in range(12):
   u=x+w*((j+.5)/12-.5)
   bracket(u,0,top-1.32,1.02)
   box(u,0,h+.42,.133,.35,1.28,'rouge')
   box(u,0,h-.26,.073,.57,.25,'gold')
  for sign in [-1,1]:
   post=x+sign*(w/2-.35)
   for j in range(6):box(post-sign*.14*j,0,h-1.41+j*.235,.48+j*.25,.59,.211,['rouge','teal','jade'][j%3])
   beam((post,0,h-1.62),(post-sign*1.84,0,h),.128,'teal')
  if i==2:
   box(x,0,h+.48,3.18,.79,1.34,'jade')
   for side in [-1,1]:
    for z in [h+.48,h+1.79]:box(x,side*.42,z,3.23,.06,.074,'gold')
    for v in [-1,1]:box(v*1.57,side*.42,h+.49,.074,.06,1.28,'gold')
  roof(x,0,top-.71,w+1.78,3.4,1.38 if i==2 else 1.12,.72,'rim','jade')
 flush('Paifang')
def export():
 names=list(assets)
 if HIGH:
  for k,ob in assets.items():ob.use_fake_user=True
  bpy.ops.wm.save_as_mainfile(filepath=str(ARCH/'Beijing.blend'),compress=True)
 else:
  bpy.ops.export_scene.gltf(filepath=str(WEB/'beijing.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_active_vertex_color_when_no_material=True,export_yup=True,export_cameras=False,export_lights=False)
 print('ASSETS',[(k,len(assets[k].data.polygons)) for k in names])
def position():
 assets['Arrow'].location.y=-158.4
 assets['Paifang'].location.y=-303.6
 assets['Timber'].location.z=14.7
