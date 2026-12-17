"""Rebuild the sets once and make animated scene strips with the final mix."""
from pathlib import Path
import bpy,sys
from mathutils import Vector
here=Path(__file__).resolve().parent
sys.path[:0]=[str(here),str(here.parent),str(here.parents[1]/'walls')]
from details import refine
from director import cuts,moves,shots,pose,destination
import assets as kit
kit.OUT=destination
kit.work=here/'artifacts'
import layout as l
from staging import stages
from streets import rng
import edit
edit.shots=shots;edit.pose=pose
sets={}
for key,src,d,label in cuts:
 if src not in sets:
  rng.seed(195107+sum(map(ord,src)))
  l.items={}
  stages[src]()
  if kit.verts:
   kit.flush('Tail_'+src)
   l.items['Tail_'+src]=[(0,0,0,0,1,1,1,0)]
  sets[src]=l.items
 l.sets[key]=refine(key,sets[src]) if key in moves else sets[src]
file='北京六门·镜头与剪辑.blend'
edit.saveEdit(file,1920,'f03')
master=bpy.data.scenes.new('00 · 北京六门')
master.render.resolution_x=1920;master.render.resolution_y=1080;master.render.resolution_percentage=100
master.render.fps=24;master.frame_end=4320;master.sync_mode='AUDIO_SYNC'
vse=master.sequence_editor_create()
strips=vse.strips if hasattr(vse,'strips') else vse.sequences
frame=1
for i,(key,src,d,caption) in enumerate(cuts):
 sc=bpy.data.scenes['%02d · %s'%(i+1,caption)]
 lamp=next(o for o in sc.objects if o.type=='LIGHT')
 if key in moves:light=moves[key][-3]
 else:light={'chao':(-.78,-.78,.42),'east':(.42,-.94,.38),'west':(-.9,.78,.57),'xizhi':(-.9,.78,.57),'anding':(-.79,.47,.63),'north':(-.97,-.1,.34)}.get(key,(.8,-.55,.49))
 lamp.rotation_euler=Vector(light).to_track_quat('Z','Y').to_euler()
 shot=strips.new_scene(sc.name,sc,2,frame)
 master.timeline_markers.new(sc.name,frame=frame)
 assert shot.frame_final_duration==24*d
 frame+=24*d
score=strips.new_sound('立体声混音',str(destination/'北京六门·立体声混音.wav'),1,1)
bpy.ops.file.pack_all()
assert score.sound.packed_file and frame==4321
master.frame_set(1)
bpy.context.window.scene=master
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.type='SEQUENCE_EDITOR';area.spaces.active.view_type='SEQUENCER_PREVIEW'
bpy.ops.wm.save_as_mainfile(filepath=str(destination/file),compress=True)
print('MASTER',len(strips),score.frame_final_duration)
