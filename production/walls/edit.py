"""Build a ten-scene .blend alongside the Metal geometry cache.
Run under Blender 4.5 with create.py -- --edit.
"""
import bpy,os,math
import numpy as np
from mathutils import Vector
from assets import assets,OUT,work,s
from camera import pose,shots
from layout import sets
def saveLibrary():
 s.name=f'{len(shots)+1:02d} · 构件'
 for ob in list(s.objects):s.collection.objects.unlink(ob)
 # Keep one template at the origin outside all rendered scenes.
 for k,ob in assets.items():
  ob.location=(0,0,0);ob.scale=(1,1,1);ob.rotation_euler=(0,0,0);ob.use_fake_user=True
  if k in ['Corner','OldHall','EastHall','Curtain0','Bastion','Foot0','Booth','Track','Elm1','Swift','Barrier1']:
   base=bpy.data.objects.new(k+' 展示',ob.data);s.collection.objects.link(base)
   i=len(s.objects)-1;base.location=(55*(i%4),-53*(i//4),0)
 for ob in list(s.objects):
  if '展示' not in ob.name:s.collection.objects.unlink(ob)
def geometry_group(name):
 n=bpy.data.node_groups.new('分布 · '+name,'GeometryNodeTree')
 for direct in ['INPUT','OUTPUT']:
  n.interface.new_socket(name='Geometry',in_out=direct,socket_type='NodeSocketGeometry')
 nodes=n.nodes
 input=nodes.new('NodeGroupInput');input.location=(-720,200)
 output=nodes.new('NodeGroupOutput');output.location=(290,150)
 inst=nodes.new('GeometryNodeInstanceOnPoints');inst.location=(0,175)
 proto=nodes.new('GeometryNodeObjectInfo');proto.location=(-340,50)
 proto.inputs['Object'].default_value=assets[name]
 n.links.new(input.outputs['Geometry'],inst.inputs['Points'])
 n.links.new(proto.outputs['Geometry'],inst.inputs['Instance'])
 for i,tag in enumerate(['Rotation','Scale']):
  a=nodes.new('GeometryNodeInputNamedAttribute');a.data_type='FLOAT_VECTOR';a.location=(-320,-208-i*165)
  a.inputs['Name'].default_value=tag
  n.links.new(a.outputs['Attribute'],inst.inputs[tag])
 n.links.new(inst.outputs['Instances'],output.inputs['Geometry'])
 return n
groups={}
def layout(sc,name,instances,nframes):
 col=sc.collection
 if len(instances)>52 and not any(r[7] for r in instances):
  if name not in groups:groups[name]=geometry_group(name)
  me=bpy.data.meshes.new(name+' · 位置')
  me.from_pydata([r[:3] for r in instances],[],[])
  for tag,arr in [('Scale',[r[4:7] for r in instances]),('Rotation',[(0,0,r[3]) for r in instances])]:
   m=me.attributes.new(tag,'FLOAT_VECTOR','POINT')
   m.data.foreach_set('vector',np.array(arr,dtype='f').ravel())
  o=bpy.data.objects.new(name+' · 分布',me);col.objects.link(o)
  o.modifiers.new('实例','NODES').node_group=groups[name]
  return
 for r in instances:
  x,y,z,a,w,d,h,v=r
  obj=bpy.data.objects.new(name,assets[name].data);col.objects.link(obj)
  obj.location=(x,y,z);obj.rotation_euler.z=a;obj.scale=(w,d,h)
  if v:
   obj.keyframe_insert('location',frame=1)
   distance=v*(nframes-1)/24
   obj.location=(x-math.sin(a)*distance,y+math.cos(a)*distance,z)
   obj.keyframe_insert('location',frame=nframes)
def saveEdit(filename='北京城墙-镜头工程.blend',width=3840,focus_key='corner'):
 saveLibrary()
 for i,(key,duration,caption) in enumerate(shots):
  sc=bpy.data.scenes.new('%02d · %s'%(i+1,caption))
  sc.unit_settings.system='METRIC'
  sc.render.resolution_x=width;sc.render.resolution_y=width*9//16;sc.render.resolution_percentage=100;sc.render.fps=24
  sc.render.filepath='//artifacts/edit/'+key+'-'
  sc.frame_start=1;sc.frame_end=n=duration*24
  for name,arr in sets[key].items():layout(sc,name,arr,n)
  data=bpy.data.cameras.new('摄影机 '+caption);data.sensor_width=36;data.clip_end=40000;data.clip_start=8 if key in ['city','return'] else .24
  cam=bpy.data.objects.new(key,data);cam.rotation_mode='QUATERNION'
  sc.collection.objects.link(cam);sc.camera=cam
  for f in range(1,n+1):
   loc,look,lens=pose(key,(f-1)/(n-1));cam.location=loc
   q=(Vector(look)-cam.location).to_track_quat('-Z','Y')
   if q.dot(cam.rotation_quaternion)<0:q.negate()
   cam.rotation_quaternion=q;data.lens=lens
   cam.keyframe_insert('location',frame=f)
   cam.keyframe_insert('rotation_quaternion',frame=f)
   data.keyframe_insert('lens',frame=f)
  world=bpy.data.worlds.new(key+' · 天光');world.use_nodes=True
  world.node_tree.nodes.get('Background').inputs[0].default_value=(.69,.78,.91,1);sc.world=world
  light=bpy.data.lights.new(key+' · 晨光','SUN');light.energy=4.3;light.color=(1,.78,.57)
  sun=bpy.data.objects.new(key+' · 太阳',light);sc.collection.objects.link(sun)
  v={'east':(.42,-.94,.38),'wall':(.82,-.36,.33),'west':(-.93,.42,.45),'north':(-.97,-.10,.34)}.get(key,(.91,-.42,.39))
  sun.rotation_euler=Vector(v).to_track_quat('Z','Y').to_euler()
  sc.frame_set(1)
  if key==focus_key:focus=sc
  print(sc.name,len(sc.objects),flush=True)
 for a in bpy.data.actions:
  for curve in a.fcurves:
   for p in curve.keyframe_points:p.interpolation='LINEAR'
 bpy.context.window.scene=focus
 for area in bpy.context.screen.areas:
  if area.type=='VIEW_3D':
   view=area.spaces.active
   view.clip_end=46000;view.region_3d.view_perspective='CAMERA';view.shading.color_type='MATERIAL'
   view.overlay.show_overlays=False
 bpy.ops.wm.save_as_mainfile(filepath=str(OUT/filename),compress=True)
