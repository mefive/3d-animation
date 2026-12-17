from render import output,ff,shots,work
import subprocess as sp
import numpy as np
for title,sequence in [('北京六门',shots[:-1]),('东南角楼与东便门',shots[-1:])]:
    cuts=np.cumsum([s*24 for k,s,t in sequence])
    track=None
    for variant in ['1951','无字幕']:
        file=output/(title+'-'+variant+'.mp4')
        report=sp.run([ff,'-hide_banner','-i',str(file)],capture_output=True,text=True).stderr
        assert '1920x1080' in report and '24 fps' in report and '48000 Hz, stereo' in report
        def decode(*args):
            return sp.check_output([ff,'-v','error','-xerror','-i',str(file),*args,'pipe:1'])
        rgb=np.frombuffer(decode('-an','-vf','scale=160:90','-pix_fmt','rgb24','-f','rawvideo'),np.uint8).reshape(-1,90,160,3)
        samples=np.frombuffer(decode('-vn','-f','s16le'),'<i2').reshape(-1,2)
        assert len(rgb)==cuts[-1] and abs(len(samples)-len(rgb)*2000)<1024
        assert rgb.mean(axis=(1,2,3)).min()>12 and abs(samples.astype('i4')).max()<32767
        if track is None:track=samples
        else:assert np.array_equal(samples,track)
        delta=np.abs(np.diff(rgb.astype('i2'),axis=0)).mean(axis=(1,2,3))
        print(file.name,len(rgb),len(samples),round(delta.max(),2),np.sort(np.argsort(delta)[-7:])+1)
        if len(cuts)>1:assert np.array_equal(np.sort(np.argsort(delta)[-7:])+1,cuts[:-1])
        else:assert delta.max()<20
