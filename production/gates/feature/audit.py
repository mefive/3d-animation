import sys,os,bpy,math
from mathutils import Vector
sys.path.insert(0,os.path.dirname(__file__))
from director import shots,pose
master=bpy.data.scenes['00 · 北京六门']
assert len(bpy.data.scenes)==34 and not bpy.data.libraries
strips=master.sequence_editor.strips
assert len(strips)==33 and master.frame_end==4320
assert next(t for t in strips if t.type=='SOUND').sound.packed_file
frame=1
for i,(name,length,title) in enumerate(shots):
 sc=bpy.data.scenes['%02d · %s'%(i+1,title)]
 bpy.context.window.scene=sc
 assert sc.frame_end==length*24 and sc.render.fps==24
 take=next(t for t in strips if t.type=='SCENE' and t.scene==sc)
 assert take.frame_final_start==frame and take.frame_final_duration==length*24
 frame+=length*24
 for f in [1,12*length,24*length]:
  sc.frame_set(f)
  cam=sc.camera.evaluated_get(bpy.context.evaluated_depsgraph_get())
  pos,at,lens=pose(name,(f-1)/(length*24-1))
  assert (cam.location-Vector(pos)).length<.002
  assert abs(cam.data.lens-lens)<.001
  assert (cam.rotation_quaternion@Vector((0,0,-1))).dot((Vector(at)-Vector(pos)).normalized())>.99999
print('Checked 32 scene strips and their cameras, plus stereo master.',frame-1)
