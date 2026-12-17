"""Re-render the two inscribed fascias in the original camera. Keep unaffected render pixels."""
import bpy, sys,math,os,json
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
root=Path(__file__).resolve().parents[2]
film=root/'films/beijing-1951'
bpy.ops.wm.open_mainfile(filepath=str(film/'Qianmen.blend'))
s=bpy.context.scene
with bpy.data.libraries.load(str(root/'production/beijing/models/Beijing.blend')) as (src,dst):
 dst.objects=['Inscription','Shop2']
sign=next(o for o in s.objects if o.name.startswith('Inscription'))
store=next(o for o in s.objects if o.name.startswith('Shop2'))
sign.data=dst.objects[0].data
store.data=dst.objects[1].data
# No font dependency remains, the glyphs are mesh data.
print('NEW GLYPHS',len(sign.data.vertices),len(store.data.vertices))
assert len(sign.data.vertices)>1400
s.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(film/'artifacts/Qianmen-Corrected.blend'),compress=True)
pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.refresh_devices()
for d in pr.devices:d.use=d.type=='METAL'
s.cycles.device='GPU';s.render.use_persistent_data=True
s.render.use_border=True;s.render.use_crop_to_border=True
dest=film/'artifacts/plaques';dest.mkdir(exist_ok=True)
W,H=1920,1080
for f in [146,10,235]+[k for k in range(1,241) if k not in (146,10,235)]:
 if (dest/f'{f:04}.json').exists():continue
 s.frame_set(f)
 ranges=[]
 for ob,limits in [(sign,((-1.71,1.71),(-.6,-.29),(10.04,11.68))),(store,((-5.56,3.0),(-2.85,-.3),(3.56,8.76)))]:
  proj=[world_to_camera_view(s,s.camera,ob.matrix_world@Vector((x,y,z))) for x in limits[0] for y in limits[1] for z in limits[2]]
  l=max(0,math.floor(min(p.x for p in proj)*W)-15);r=min(W,math.ceil(max(p.x for p in proj)*W)+15)
  b=max(0,math.floor(min(p.y for p in proj)*H)-15);t=min(H,math.ceil(max(p.y for p in proj)*H)+15)
  if l<r and b<t:ranges.append([l,H-t,r,H-b])
 if not ranges:continue
 x=min(r[0] for r in ranges);y=min(r[1] for r in ranges)
 w=max(r[2] for r in ranges)-x;h=max(r[3] for r in ranges)-y
 # Blender rounds normalised crop limits down.
 s.render.border_min_x=(x+.02)/W;s.render.border_max_x=min(1,(x+w+.02)/W)
 s.render.border_min_y=(H-y-h+.02)/H;s.render.border_max_y=min(1,(H-y+.02)/H)
 s.render.filepath=str(dest/f'{f:04}.png')
 bpy.ops.render.render(write_still=True)
 (dest/f'{f:04}.json').write_text(json.dumps([x,y,w,h,ranges]))
 print('CAPTION',f,w,h,flush=True)
