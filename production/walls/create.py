import sys,os
sys.path.insert(0,os.path.dirname(__file__))
web='--web' in sys.argv
if web:sys.argv.append('--low')
from assets import *
if web:
 bpy.ops.object.select_all(action='DESELECT')
 for name in ['Corner','EastHall','OldHall','Booth','Barrier0','Barrier1','Fence1']:
  assets[name].select_set(True)
 bpy.ops.export_scene.gltf(filepath=str(WEB/'walls.glb'),use_selection=True,export_format='GLB',
    export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=True,
    export_active_vertex_color_when_no_material=True,export_yup=True,export_cameras=False,export_lights=False)
else:
 from layout import *
 save()
 if '--edit' in sys.argv:
  from edit import saveEdit
  saveEdit()
