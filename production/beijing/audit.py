"""Check shared assets and animated scene for unintended external dependencies."""
from pathlib import Path
import bpy, math
here=Path(__file__).resolve().parent
files=[here/'models/Beijing.blend',here/'models/CityModules.blend',here.parents[1]/'films/beijing-1951/Qianmen.blend']
for file in files:
 bpy.ops.wm.open_mainfile(filepath=str(file))
 s=bpy.context.scene
 links=set(bpy.utils.blend_paths(absolute=True,packed=False))
 # Blender retains append provenance for duplicate detection. All used meshes must be local.
 assert not bpy.data.libraries and not any(ob.library or (ob.data and ob.data.library) for ob in s.objects)
 assert all(Path(p).name=='Beijing.blend' and Path(p).exists() for p in links),links
 print(file.name,len(s.objects),'objects',len(bpy.data.actions),'actions')
 if file.name=='Qianmen.blend':
  assert s.camera and s.frame_end==480 and s.render.fps==24
  inscription=next(o for o in s.objects if o.name.startswith('Inscription'))
  assert len(inscription.data.vertices)>1400
  for i in [1,120,121,240,241,360,361,480]:
   s.frame_set(i)
   assert all(math.isfinite(x) for x in s.camera.location)
   print('frame',i,'lens',s.camera.data.lens,'height',s.camera.location.z)
