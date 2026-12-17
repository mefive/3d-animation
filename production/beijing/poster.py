import bpy
from pathlib import Path
folder=Path(__file__).resolve().parents[2]/'films/beijing-1951'
bpy.ops.wm.open_mainfile(filepath=str(folder/'Qianmen.blend'))
scene=bpy.context.scene
pr=bpy.context.preferences.addons['cycles'].preferences
pr.compute_device_type='METAL';pr.refresh_devices()
for d in pr.devices:d.use=d.type=='METAL'
scene.cycles.device='GPU';scene.cycles.samples=24;scene.cycles.adaptive_threshold=.052
scene.render.resolution_percentage=100
scene.render.resolution_x=3840;scene.render.resolution_y=2160
scene.frame_set(146)
scene.render.filepath=str(folder/'artifacts/4k.png')
print('CAMERA',scene.camera.name,scene.camera.location,scene.frame_end)
print('OBJECTS',len(scene.objects),len(bpy.data.actions))
bpy.ops.render.render(write_still=True)
