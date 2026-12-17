"""Original 20 s stereo score and Foley. All sound sources synthesized in NumPy."""
from pathlib import Path
import numpy as np, wave
out=Path(__file__).resolve().parents[2]/'films/beijing-1951'
rate=48000;T=20;N=rate*T;t=np.arange(N)/rate
rng=np.random.default_rng(1951)
def timeline(d):return np.arange(round(d*rate))/rate
def sin(f,u):return np.sin(f*u*2*np.pi)
def env(a,x,b):return np.clip((x-a)/(b-a),0,1)
def hann(x):return .5-.5*np.cos(np.pi*np.clip(x,0,1))
def attack(u,d):return hann(u/d)
def noise(n,lo,hi):
 x=rng.standard_normal(n)
 ff=np.fft.rfftfreq(n,1/rate)
 f=1/np.sqrt(1+(ff/hi)**6)
 f*=ff/np.sqrt(ff**2+lo**2)
 a=np.fft.irfft(np.fft.rfft(x)*f,n)
 return a/a.std()
def stereo():return np.zeros((N,2),float)
music=stereo();street=stereo();tram=stereo()
def add(dst,start,a,pan=0,g=1):
 i=round(start*rate);length=min(N-i,len(a))
 if length<=0:return
 left=np.sqrt(.5-.5*pan);right=np.sqrt(.5+.5*pan)
 if np.ndim(left):left=left[:length];right=right[:length]
 dst[i:i+length,0]+=a[:length]*left*g;dst[i:i+length,1]+=a[:length]*right*g
def hz(note):return 440*2**((note-69)/12)
def pluck(n,at,amp,pan):
 u=timeline(3.6);f=hz(n);a=0
 for i in range(1,10):
  strength=(.24+np.sin(i*.706)**2)/i**1.15
  for delta in (-.0006,.0006):
   a+=strength*np.exp(-u*(1.34+.50*i))*sin(f*i*(1+i*i*.000125+delta),u+.00004*np.sin(27*u)*attack(u,.45))
 a+=noise(len(u),4500,8250)*np.exp(-u*88)*.041
 add(music,at,a*attack(u,.006)*attack(u[::-1],.16),pan,amp)
def bow(n,at,length,amp,pan):
 u=timeline(length);a=0;f=hz(n)
 p=f*u+.027*sin(5.24,u)*attack(u,.66)+.009*sin(2.13,u)
 for i in range(1,11):a+=sin(i,p+.001*float(rng.random()))/i**1.64
 add(music,at,(a+.011*noise(len(u),700,1800))*attack(u,.76)*attack(u[::-1],.94)*(.94+.05*sin(.641,u)),pan,amp)
for i,notes in enumerate([(38,45,57),(35,42,54),(31,38,50),(33,40,52),(38,45,54)]):
 for k,n in enumerate(notes):
  bow(n,3.85*i+.13*k,4.7-k*.14,.079/(1+.52*k),[-.19,.23,.06][k])
for j,(start,root) in enumerate([(0,50),(3.85,47),(7.7,43),(11.55,45),(15.4,50)]):
 for i,offset in enumerate([0,7,12,7]):
  pluck(root+offset,start+.42+i*.965,.071/(1+i*.2),-.23)
for n,at,amp in [(69,.19,.134),(74,1.31,.123),(76,2.27,.101),(78,2.77,.10),(74,3.26,.097),(71,4.28,.116),(69,5.25,.069),(66,7.25,.054),(62,8.3,.072),(66,9.72,.092),(69,10.21,.123),(71,10.71,.12),(74,11.21,.099),(78,12.09,.125),(76,13.56,.128),(74,14.52,.12),(69,15.89,.096),(66,16.8,.109),(62,17.81,.144)]:
 pluck(n,at,amp,.19+.13*np.sin(at))
# Wide, low early reflections. No external samples.
for ms,g in [(31,.12),(83,.095),(138,.084),(245,.06),(410,.045),(618,.021)]:
 d=round(ms*rate/1000);music[d:]+=g*music[:-d,::-1]
for i in range(2):
 street[:,i]=noise(N,105,368)*.015*(.8+.15*sin(.44,t+i)+.21*sin(.12,t-.4))
 street[:,i]+=noise(N,1400,3900)*.0028*(1+.52*sin(.32,t+1.43*i))
# Street murmur gets closer during the low shot.
city=.39+.68*env(4,t,5.4)*env(15.4,t,13.4)
for j in range(180):
 u=timeline(rng.uniform(.25,1.25));f=rng.uniform(96,286)
 p=u*f+1.82*sin(rng.uniform(1.4,3.3),u)
 a=sum(sin(i,p)/i for i in range(1,5))
 add(street,rng.uniform(0,19.6),a*np.sin(np.pi*u/u[-1])**2*(.72-.28*sin(rng.uniform(3,7),u)),rng.uniform(-1,1),.004)
def bell(at,f,g,p):
 u=timeline(2.5)
 y=0
 for r,m,h in [(1,1,2.83),(1.009,.38,3.18),(2.63,.39,4.7),(4.17,.225,5.6),(5.43,.12,7.6)]:
  y+=sin(f*r,u)*np.exp(-h*u)*m
 add(tram,at,y*attack(u,.0016)*attack(u[::-1],.12),p,g)
for at in [4.71,5.17]:bell(at,787,.112,-.3)
for at in [10.44,10.55,13.96,14.08]:bell(at,1621,.027,.51)
for at in [1.1,1.34,2.8,11.39,11.81,16.25,16.53,17.83]:
 u=timeline(.23)
 add(street,at,sin(rng.uniform(2800,3380),u+.012*sin(4,u))*np.sin(np.pi*u/u[-1])**3,.68*sin(.13,at),.012)
for base in [5.35,9.1,11.4,13.85]:
 for j in range(6):
  u=timeline(.21)
  add(street,base+j*.48,(noise(len(u),45,120)*.92+noise(len(u),920,3130)*.27)*np.exp(-26*u)*attack(u,.006),-.6+.18*j,.022)
# Southbound car passes the moving street camera at about 9.1 seconds.
distance=np.sqrt(6.75**2+((9.08-t)*8.58)**2)
gain=(7.0/distance)**.88*(.19+.81*env(3.78,t,5.09)*env(11.8,t,9.56))
p=t-distance/343
hum=(sin(55,p)+.54*sin(111.8,p)+.29*sin(218,p)+.13*sin(440,p))*gain
wander=.9+.1*sin(2.93,p)
roll=noise(N,80,269)*.70+noise(N,430,1554)*.25+noise(N,3600,5311)*.04
add(tram,0,(hum*.075+roll*.086*gain)*wander,-.86*7/distance)
for at in np.arange(.3,11.4,1.92):
 for delay in [0,.16,.74,.9]:
  u=timeline(.28)
  i=round((at+delay)*rate)
  add(tram,at+delay,(sin(152,u)+noise(len(u),320,1377)*.42)*np.exp(-u*25)*attack(u,.002),-.78*7/distance[i],.15*gain[i])
street*=city[:,None]
for ms,g in [(38,.16),(84,.11),(132,.089),(247,.05)]:
 d=round(ms*rate/1000)
 tram[d:]+=tram[:-d,::-1]*g
def save(name,a):
 with wave.open(str(out/name),'wb') as w:
  w.setparams((2,2,rate,0,'NONE',''))
  w.writeframes((np.clip(a,-1,1)*32765).astype('<i2').tobytes())
fade=(attack(t,.11)*attack(t[::-1],1.48))[:,None]
a=(music+street+tram)*fade
mix=.9*np.tanh(a*2.36)
save('artifacts/music.wav',music*fade*2)
save('artifacts/street.wav',(street+tram)*fade*1.7)
save('Qianmen.wav',mix)
print('peak, rms',np.max(np.abs(mix)),np.sqrt((mix**2).mean()))
