import sys,os,bpy
from mathutils import Vector
sys.path.insert(0,os.path.dirname(__file__))
from camera import shots,pose
assert len(bpy.data.scenes)==len(shots)+1 and not bpy.data.libraries
for i,(name,length,title) in enumerate(shots):
 sc=bpy.data.scenes['%02d · %s'%(i+1,title)]
 bpy.context.window.scene=sc
 assert sc.frame_end==length*24 and sc.render.fps==24
 for frame in [1,12*length,24*length]:
  sc.frame_set(frame)
  graph=bpy.context.evaluated_depsgraph_get()
  cam=sc.camera.evaluated_get(graph)
  pos,focus,lens=pose(name,(frame-1)/(length*24-1))
  assert (cam.location-Vector(pos)).length<.02,(sc.name,frame,cam.location,pos,sc.camera.animation_data.action.name,bpy.context.scene.name)
  assert abs(cam.data.lens-lens)<.001
  forward=cam.rotation_quaternion@Vector((0,0,-1))
  assert forward.dot((Vector(focus)-Vector(pos)).normalized())>.99999
 count=sum(1 for o in bpy.context.evaluated_depsgraph_get().object_instances if o.is_instance)
 print(sc.name,len(sc.objects),count)
 if name in ['city','corner','east']:assert count>100
print('Camera and instance checks passed.')
