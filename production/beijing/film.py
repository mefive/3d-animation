import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from people import *
from mathutils import Vector
import time
def obj(name,data,location):
 o=bpy.data.objects.new(name,data);s.collection.objects.link(o);o.location=location;return o
def aim(o,p):
 o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
s.world=bpy.data.worlds.new('Summer');s.world.use_nodes=True
nt=s.world.node_tree;sky=nt.nodes.new('ShaderNodeTexSky');sky.sky_type='NISHITA';sky.sun_elevation=.61;sky.sun_rotation=2.23;sky.sun_disc=False;sky.air_density=1.2;sky.dust_density=1.7
nt.links.new(sky.outputs[0],nt.nodes.get('Background').inputs[0]);nt.nodes.get('Background').inputs[1].default_value=.19
sun=obj('日光',bpy.data.lights.new('日光','SUN'),(-104,-119,100))
sun.data.energy=5.25;sun.data.angle=.025;sun.data.color=(1,.847,.68);aim(sun,(0,0,0))
cam=obj('Qianmen',bpy.data.cameras.new('Lens'),(36,-275,8));cam.data.lens=46;cam.data.clip_end=13000;s.camera=cam;aim(cam,(0,-158,16))
s.render.engine='CYCLES'
pr=bpy.context.preferences.addons['cycles'].preferences;pr.compute_device_type='METAL';pr.refresh_devices()
for d in pr.devices:d.use=d.type=='METAL'
s.cycles.device='GPU';s.cycles.samples=7;s.cycles.max_bounces=3;s.cycles.use_denoising=True
s.render.use_persistent_data=True
s.render.resolution_x=1920;s.render.resolution_y=1080;s.render.resolution_percentage=66
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
s.view_settings.look='AgX - Medium High Contrast'
s.render.fps=24;s.frame_start=1;s.frame_end=480
s.cycles.samples=8;s.cycles.max_bounces=2;s.cycles.diffuse_bounces=1
s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.1
s.render.image_settings.file_format='PNG';s.render.image_settings.compression=12
s.render.resolution_percentage=100
cam.data.sensor_width=36
# Mist pass adds atmospheric separation without affecting the close architecture
s.view_layers[0].use_pass_mist=True;s.world.mist_settings.start=38
s.world.mist_settings.depth=845;s.world.mist_settings.falloff='QUADRATIC'
s.use_nodes=True
comp=s.node_tree;comp.nodes.clear()
image=comp.nodes.new('CompositorNodeRLayers')
f=comp.nodes.new('CompositorNodeMath');f.operation='MULTIPLY';f.inputs[1].default_value=.88
mix=comp.nodes.new('CompositorNodeMixRGB');mix.inputs[2].default_value=(.72,.84,.95,1)
output=comp.nodes.new('CompositorNodeComposite')
comp.links.new(image.outputs['Mist'],f.inputs[0]);comp.links.new(f.outputs[0],mix.inputs[0])
comp.links.new(image.outputs['Image'],mix.inputs[1]);comp.links.new(mix.outputs[0],output.inputs[0])

def camera(t):
 shot=min(3,int(t/5));u=(t-shot*5)/5
 if shot==0:
  p=(-17+12*u,-464+46*u,47-19*u);look=(0,-308+66*u,18-10*u);lens=48
 elif shot==1:
  p=(4.3+.38*u,-400+12*u,2.16+.56*u);look=(-1.5,-326,4.9);lens=47
 elif shot==2:
  p=(-4.5+.91*u,-257+7*u,3.68+.66*u);look=(0,-158,16.7);lens=38
 else:
  p=(107+29*u,-222-7*u,41+25*u);look=(-6,-90,13);lens=38
 cam.location=p;aim(cam,look);cam.data.lens=lens
crowd=cast()
trams=[actor_obj('Tram') for i in range(2)]
def move(f,animate=False):
 t=(f-1)/24
 camera(t)
 if animate:
  for path in ['location','rotation_euler']:cam.keyframe_insert(data_path=path,frame=f)
  cam.data.keyframe_insert(data_path='lens',frame=f)
 for person in crowd:person.update(t,f if animate else None)
 for ob,sign in zip(trams,[-1,1]):
  pos,a=trampos(t,sign);key(ob,f if animate else None,pos,a)
def render(f,path):
 s.render.filepath=str(path);bpy.ops.render.render(write_still=True)
if '--preview' in sys.argv:
 s.render.resolution_percentage=54
 s.cycles.samples=4
 for f in [1,155,308,440,120]:
  move(f);render(f,FILM/'artifacts'/('test%03d.png'%f))
else:
 frames=set(range(1,482,4))|{120,121,240,241,360,361,480}
 for f in sorted(frames):move(f,True)
 for action in bpy.data.actions:
  for fc in action.fcurves:
   for p in fc.keyframe_points:p.interpolation='LINEAR'
 s.frame_set(1)
 bpy.ops.wm.save_as_mainfile(filepath=str(FILM/'Qianmen.blend'),compress=True)
 if '--bench' in sys.argv:
  for f in [181,182,183,184]:
   s.frame_set(f);render(f,FILM/'artifacts'/('bench%d.png'%f))
