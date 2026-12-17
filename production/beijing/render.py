from pathlib import Path
import bpy,sys,math,os,time
from mathutils import Vector
base=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(base/'models/Beijing.blend'))
s=bpy.context.scene
def obj(name,data,location):
 o=bpy.data.objects.new(name,data);s.collection.objects.link(o);o.location=location;return o
def aim(o,p):
 o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
s.world=bpy.data.worlds.new('Summer');s.world.use_nodes=True
nt=s.world.node_tree;sky=nt.nodes.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_elevation=.61;sky.sun_rotation=2.23;sky.sun_disc=False;sky.air_density=1.2;sky.dust_density=1.7
nt.links.new(sky.outputs[0],nt.nodes.get('Background').inputs[0]);nt.nodes.get('Background').inputs[1].default_value=.27
sun=obj('日光',bpy.data.lights.new('日光','SUN'),(-100,-130,130))
sun.data.energy=4.1;sun.data.angle=.025;sun.data.color=(1,.847,.68);aim(sun,(0,0,0))
cam=obj('Qianmen',bpy.data.cameras.new('Lens'),(36,-275,8));cam.data.lens=46;cam.data.clip_end=13000;s.camera=cam;aim(cam,(0,-158,16))
s.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.refresh_devices()
for d in pr.devices:d.use=d.type=='METAL'
s.cycles.device='GPU';s.cycles.samples=7;s.cycles.max_bounces=3;s.cycles.use_denoising=True
s.render.use_persistent_data=True
s.render.resolution_x=1920;s.render.resolution_y=1080;s.render.resolution_percentage=66
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
s.view_settings.look='AgX - Medium High Contrast'
s.render.filepath=str(base/'artifacts/first.png')
bpy.ops.render.render(write_still=True)
