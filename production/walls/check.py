"""Decode all deliveries and verify picture, sound duration, cut frames and matching stereo tracks."""
from render import output, ff, shots
import subprocess as sp
import numpy as np
cuts=np.cumsum([d*24 for _,d,_ in shots])
clean=None
for path in sorted(output.glob('城墙上的北京-*.mp4'),key=lambda f:'无字幕' not in f.name):
    report=sp.run([ff,'-hide_banner','-i',str(path)],capture_output=True,text=True).stderr
    print(path.name,flush=True)
    print(*[s.strip() for s in report.splitlines() if 'Duration:' in s or 'Stream #' in s],sep='\n')
    assert '00:01:00.00' in report and '24 fps' in report and '48000 Hz, stereo' in report
    assert ('1920x1080' if '分享' in path.name else '3840x2160') in report
    def decode(*args):
        return sp.check_output([ff,'-loglevel','error','-xerror','-i',str(path),*args,'pipe:1'])
    frames=np.frombuffer(decode('-map','0:v','-vf','scale=160:90','-pix_fmt','rgb24','-f','rawvideo'),np.uint8).reshape(-1,90,160,3)
    samples=np.frombuffer(decode('-map','0:a','-f','s16le'),'<i2').reshape(-1,2)
    assert len(frames)==cuts[-1] and abs(len(samples)-cuts[-1]*2000)<1024
    delta=np.abs(np.diff(frames.astype('i2'),axis=0)).mean(axis=(1,2,3))
    transitions=np.sort(np.argsort(delta)[-len(shots)+1:])+1
    print('帧数',len(frames),'每声道采样数',len(samples),'换镜帧（从 0 起）',transitions,'最低平均亮度',round(frames.mean(axis=(1,2,3)).min(),1),flush=True)
    assert np.array_equal(transitions,cuts[:-1])
    assert frames.mean(axis=(1,2,3)).min()>15 and np.abs(samples.astype('i4')).max()<32767
    if clean is None:clean=samples
    else:assert np.array_equal(samples,clean)
