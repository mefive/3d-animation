import bpy,sys,time
from pathlib import Path
base=Path(__file__).resolve().parents[2]/'films/beijing-1951'
bpy.ops.wm.open_mainfile(filepath=str(base/'Qianmen.blend'))
s=bpy.context.scene;pr=bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type='METAL';pr.refresh_devices()
for d in pr.devices:d.use=d.type=='METAL'
s.cycles.device='GPU'
s.render.use_persistent_data=True
s.render.image_settings.compression=8
short='--draft' in sys.argv
dest=base/'artifacts'/('draft' if short else 'frames');dest.mkdir(exist_ok=True)
if short:
 s.render.resolution_percentage=42;s.cycles.samples=3
 frames=[1,54,119,121,139,194,239,241,303,360,361,477]+list(range(144,157))
else:
 frames=range(1,481)
for f in frames:
 out=dest/('%04d.png'%f)
 if out.exists():continue
 s.frame_set(f);s.render.filepath=str(dest/'next.png')
 bpy.ops.render.render(write_still=True)
 (dest/'next.png').replace(out)
 print('DONE',f,round(time.time(),1),flush=True)
