from finish import *
subprocess.run([ff,'-v','error','-y','-i',str(cache/'4k.png'),'-vf',grade,'-q:v','1',str(out/'前门大街-4K.jpg')],check=True)
subprocess.run([ff,'-v','error','-y','-i',str(out/'前门大街-4K.jpg'),'-vf','scale=1000:-2',str(cache/'poster-check.png')],check=True)
