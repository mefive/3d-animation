"""Original narrow-band bowed and plucked music, early reflections and location beds."""
from pathlib import Path
import numpy as np, wave, math
from director import destination as out, here
sr=48000
N=180*sr
rng=np.random.default_rng(195107)
def lin(n):return np.arange(int(n*sr),dtype='f')/sr
t=lin(180)
def sin(f,x):return np.sin(2*np.pi*f*x)
def ramp(v):return .5-.5*np.cos(np.clip(v,0,1)*np.pi)
def window(x,a,b,e=1.6):return ramp((x-a)/e)*ramp((b-x)/e)
def noise(n,lo,hi):
 a=rng.standard_normal(n,dtype='f')
 s=np.fft.rfft(a)
 f=np.fft.rfftfreq(n,1/sr)
 s*=f/np.sqrt(f*f+lo*lo)/np.sqrt(1+(f/hi)**6)
 a=np.fft.irfft(s,n)
 return a/np.std(a)
def put(buf,start,x,g,p):
 i=round(start*sr);n=min(N-i,len(x))
 if n<0:return
 x=x[:n]*g
 buf[i:i+n,0]+=x*np.sqrt(.5-.5*p);buf[i:i+n,1]+=x*np.sqrt(.5+.5*p)
def send(buf,amount=1):
 for lag,g in [(25,.14),(49,.117),(97,.092),(154,.072),(221,.058),(351,.064),(444,.05),(643,.037),(818,.024)]:
  k=lag*48;buf[k:]+=buf[:-k,::-1]*g*amount
def stem():return np.zeros((N,2),dtype='f')
def hz(n):return 440*2**((n-69)/12)
music=stem();air=stem();fx=stem()
def string(at,n,d,g,pan):
 u=lin(d);f=hz(n)
 pitch=u*f+.038*sin(4.6+f*.00048,u)*ramp(u/.8)+.017*sin(1.28,u)
 y=np.zeros_like(u)
 for j in range(1,13):y+=sin(j,pitch+float(rng.random())*.008)*j**-1.43
 y+=.013*noise(len(u),490,2150)
 put(music,at,y*ramp(u/1.31)*ramp(u[::-1]/1.69)*(.94+.08*sin(.63,u)),g,pan)
def lute(at,n,level,p):
 u=lin(4.8);tone=0
 for k in range(1,10):
  f=k*hz(n)*(1+k*k*.00013)
  amp=(.29+.68*np.sin(.85*k)**2)*np.exp(-u*(.95+.46*k))/k**1.04
  tone+=amp*(sin(f,u+.00007*sin(5.17,u)*ramp(u/.41))+.71*sin(f*1.0017,u))
 tone+=noise(len(u),4200,7000)*np.exp(-u*67)*.071
 put(music,at,tone*ramp(u/.006)*ramp(u[::-1]/.17),level,p)
def flute(at,n,d,g,bend):
 u=lin(d)
 env=ramp(u/.3)*ramp(u[::-1]/.52)
 phase=hz(n)*(u+.00017*sin(4.63,u)*ramp(u/.54)+.00004*sin(2.36,u)+bend*np.exp(-u*13)*.005)
 y=sin(1,phase)+.13*sin(2.001,phase)+.084*sin(3,phase)+.04*noise(len(u),1300,5400)
 put(music,at,y*env,g,.14)
def drum(at,g):
 u=lin(2)
 y=sin(47,u-.021*np.exp(-u*32))*np.exp(-u*4.5)+sin(88,u)*np.exp(-u*7)*.5+.14*noise(len(u),210,810)*np.exp(-u*29)
 put(music,at,y*ramp(u/.004),g,-.14)
# Off-line horn, orchestral string and woodwind arrangement with the old reel's plucked tone.
def bigdrum(at,pitch,level,pan):
 u=lin(3.6)
 tension=u-.064*np.exp(-u*23)
 y=sin(pitch,tension)*np.exp(-u*3.6)
 for k,a in [(1.63,.46),(2.09,.4),(2.83,.15),(3.38,.14),(4.16,.076),(7.11,.05)]:
  y+=a*sin(k*pitch,tension)*np.exp(-(2.4+k)*u)
 y+=.24*noise(len(u),180,1200)*np.exp(-37*u)+.081*noise(len(u),300,3200)*np.exp(-u*71)
 put(music,at,y*ramp(u/.003),level,pan)
def crash(at,level):
 u=lin(8.3);x=np.zeros_like(u)
 for k in [1,1.234,1.519,1.889,1.958,2.22,2.983,4.173,4.951,6.9,9.32,13.3]:
  x+=sin(97*k,u+.00026*sin(1.1,u)-.0024*np.exp(-u*2.2))*np.exp(-(k*.126+.43)*u)/np.sqrt(k)
 x+=noise(len(u),2000,6100)*.195*np.exp(-u*.98)
 put(music,at,x*ramp(u/.021)*ramp(u[::-1]/2.2),level,.1)
def swell(at,span,g):
 u=lin(span)
 y=noise(len(u),190,1900)*.66+noise(len(u),60,310)*.74
 put(music,at-span,y*ramp(u/span)**3*ramp(u[::-1]/.27),g,-.067)
for at in [0,8,15,30,36,45,65,71,90,94,104,109,125,134,140,160,165,168,171,175]:
 bigdrum(at,41.2 if at in (0,8,15,65,90,165,175) else 49,.146,.04)
 if at:bigdrum(at+.042,74,.089,-.26)
 if at>3:swell(at+.062,2.1,.017)
for at in [0,8,30,65,94,109,134,165,175]:crash(at,.028)
for base in [15,20,30,35,65,70,75,85,90,95,100,105,110,125,130,135,140,160,165,170]:
 for i in ([0,1.5,3,4,5,6.5,7.5] if base in (35,65,85,90,100,105,135,160,165,170) else [0,3,4,6.5]):
  k=int(i*2)%5
  bigdrum(base+i*.625+.01*rng.random(),[61,90,74,98,68][k],.044 if i not in (0,4) else .083,(-1)**k*.47)
for at in [7.95,37.5,64.9,89.9,108.85,133.85,164.84,170.93]:
 for i in range(8):bigdrum(at-1.52+i*.19,90+8*(i%3),.017+.005*i,(-1)**i*.4)
# Motif on plucked strings at close quarters. Stagger resonators left and right.
for i,(a,n) in enumerate([(1.06,62),(1.86,69),(3.21,74),(4,72),(4.92,69),(6.2,65),(7.51,62),(10.04,69),(11.93,67),(12.61,62),(15.07,62),(18,69),(19.86,67),(21.27,65),(23.74,62),(25.02,69),(25.9,72),(26.71,74),(29.3,67),(32.62,62),(40.04,62),(40.65,65),(41.32,67),(42.61,69),(43.54,67),(44.37,65),(45.04,62),(46.9,60),(48.78,62),(50.02,69),(50.91,72),(51.88,74),(53.76,72),(55.09,67),(56.83,65),(58,62),(60.04,65),(62.49,67),(63.78,69),(81.05,74),(82.55,72),(83.75,69),(84.33,65),(85.06,67),(87.53,69),(91.31,62),(92.58,69),(114.72,65),(115.03,69),(116.39,67),(117.23,65),(118.08,62),(119.36,60),(120.02,62),(121.03,67),(122.56,69),(123.5,72),(125,74),(127.55,67),(128.52,69),(129.76,65),(141.04,67),(142.54,65),(145.04,62),(146.24,65),(148.48,69),(149.54,72),(150.09,74),(152.63,69),(153.47,67),(155.04,62),(157.6,67),(160,69),(166,74),(169.31,72),(171.24,69),(174.38,67),(175.1,62),(175.79,69),(176.18,74)]):
 lute(a,n,.054 if n>70 else .071,.34*math.sin(i*1.35))
for a,n,d in [(2,62,3.45),(6.2,69,2.52),(24.88,69,2.98),(27.38,74,2.88),(40,74,3.09),(43.4,69,1.57),(46.2,72,2.53),(80.85,69,3.28),(86.1,62,3.68),(115,69,2.93),(118,65,2.51),(120.3,62,3.83),(149.9,74,3.37),(152.6,72,1.78),(154.1,69,3.09),(157.54,65,2.52),(174.94,62,4.07)]:flute(a,n,d,.025,1)
for a,n in [(0,38),(8,34),(15,38),(35,33),(65,31),(90,38),(104,36),(135,33),(165,34),(171,33),(175,38)]:
 string(a,n,5.71,.052,-.11)
# Six acoustic settings. Wind, lapping moat, swifts, bicycle bells, wheels and stone paving.
for i in (0,1):
 for j in range(0,180,15):
  u=lin(17)
  v=.0068*noise(len(u),110,430)+.0023*noise(len(u),640,2400)
  put(air,j,v*window(u,0,17,2),1,i*2-1)
 for a,b in [(0,4.3),(30,35),(89.3,99),(166.9,171.6)]:
  u=lin(b-a)
  y=noise(len(u),560,2710)*(.57+.27*sin(.81,u)+.2*sin(1.7,u))
  put(air,a,y*window(u,0,b-a,.63),.015,i*2-1)
for a,b in [(15.4,24.79),(39.91,52),(68.2,74.92),(114.9,126),(141.6,150.3)]:
 u=lin(b-a)
 put(fx,a,noise(len(u),81,253)*window(u,0,b-a,.65),.016,.08)
 for n in range(int(2.5*(b-a))):
  start=rng.uniform(a,b-.6);q=lin(.61)
  pitch=rng.uniform(105,273)
  y=sum(sin(pitch*k,q+.0044*sin(3.4,q))*k**-1.31 for k in range(1,6))
  put(fx,start,y*window(q,0,.61,.17),.0038,rng.uniform(-.7,.7))
 for start in np.arange(a+.32,b-.4,.39):
  q=lin(.27)
  y=(noise(len(q),110,790)*.39+sin(132,q)*.54)*np.exp(-q*21)*ramp(q/.009)
  put(fx,start+rng.random()*.041,y,.026,rng.uniform(-.54,.42))
for a in [1.2,5.83,14.16,23.63,26.4,38,47,57.1,61.32,67.2,73.7,75.61,83.13,86.25,92.44,99.61,102.41,108.73,115.23,122.46,127.4,137.52,143.66,146.65,150.27,153.41,154.13,157.62,160.61,171.5,176.32]:
 p=rng.uniform(-.8,.8)
 for i in range(2):
  u=lin(.23)
  y=sin(hz(rng.uniform(93,101)),u+.0077*sin(3.5,u)+.00131*sin(12,u))
  put(fx,a+.258*i,y*np.sin(np.pi*u/u[-1])**3,.012,p)
for at in (21.52,41.75,42.05,49.73,118.4,122.51,145.87):
 u=lin(2)
 y=sum(sin(1560*k,u)*np.exp(-u*(3+k))*gain for k,gain in ((1,.041),(1.02,.016),(2.7,.009)))
 put(fx,at,y*ramp(u/.004),1,-.23)
send(music,.58);send(fx,.63)
score=np.fromfile(here/'artifacts/concert.f32',dtype='<f4').reshape(-1,2)[7680:N+7680].copy()
score*=.98
# Diffuse stereo hall response via overlap-add. Taper the high frequencies of the returns.
def hall(x):
 n=131072;size=n//2
 env=lin(size/sr)
 result=stem()
 for c in [0,1]:
  h=noise(size,130,3400)*np.exp(-env*5.1)*ramp(env/.046)
  h[:1100]=0
  H=np.fft.rfft(h/np.linalg.norm(h),n)
  for j in range(0,N,size):
   b=x[j:j+size,c]*.7+x[j:j+size,1-c]*.3
   conv=np.fft.irfft(np.fft.rfft(b,n)*H,n)
   end=min(N,j+n)
   result[j:end,c]+=conv[:end-j]
 return result
score=score+music*.78
score=score+.196*hall(score)
fade=(ramp(t/.17)*ramp(t[::-1]/2.76))[:,None]
def wav(name,x):
 with wave.open(str(name),'wb') as f:
  f.setparams((2,2,sr,0,'NONE',''))
  f.writeframes((np.clip(x,-.998,.998)*32765).astype('<i2').tobytes())
wav(here/'artifacts/ambience.wav',(air+fx)*fade*3)
wav(here/'artifacts/orchestral.wav',score*fade*1.52)
mix=.94*np.tanh((score+air+fx)*2.05)*fade
wav(out/'北京六门·立体声混音.wav',mix)
print('peak',abs(mix).max())
