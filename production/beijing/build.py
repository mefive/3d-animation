import sys,os
sys.path.insert(0,os.path.dirname(__file__))
from kit import *
arrow();gate();paifang()
import district,life
bpy.data.fonts.remove(district.font,do_unlink=True)
if HIGH:
 position()
 for k,p in [('Inscription', (0,-303.6,0)),('Bridge',(0,-244.2,0)),('Station',(185,-112.2,0)),('Tram',(2.05,-355,.39))]:assets[k].location=p
 for i in range(6):assets['Shop'+str(i)].location=(85+i*15,-302,0)
 for i in range(3):assets['Yard'+str(i)].location=(90+i*24,-277,0)
 for i,(name,o) in enumerate(assets.items()):
  if name.startswith(('Limb','Hand','Shoe','Rickshaw','Person','Wheel','Bicycle','Wall')):o.location=(65+2*i,-326,0)
export()
