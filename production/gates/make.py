import sys
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path[:0]=[str(here),str(here.parent/'walls')]
import camera,assets
out=here.parents[1]/'films/gates-1951'
assets.OUT=out;assets.work=out/'artifacts'
import layout as l
from streets import shots,rng
from staging import stages
for key,seconds,title in shots:
 if key not in stages:continue
 l.items={}
 rng.seed(195107+sum(map(ord,key)))
 stages[key]()
 l.sets[key]=l.items
 l.output(key,l.items)
assets.libraryFile()
if '--edit' in sys.argv:
 from edit import saveEdit
 saveEdit('六门街景.blend',1920,'chao')
