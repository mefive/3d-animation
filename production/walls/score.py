"""Original narrow-band bowed and plucked music, early reflections and location beds."""
from pathlib import Path
import numpy as np, wave
out=Path(__file__).resolve().parents[2]/'films/walls-1951'
sr=48000
N=60*sr
rng=np.random.default_rng(195107)
def lin(n):return np.arange(int(n*sr),dtype='f')/sr
t=lin(60)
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
# 5 seconds per phrase, 4 quarter notes. Soft opening, widening at the corner.
for j,root in enumerate([38,38,35,31,33,38,35,31,33,35,33,38]):
 start=j*5
 intensity=[.77,.69,.95,1.12,.82,.83,.93,1.06,.84,.68,1,.83][j]
 for k,n in enumerate([root,root+7,root+12,root+(15 if root==35 else 16 if root!=33 else 19)]):
  string(start+.081*k,n,6.4,.059*intensity/(1+k*.45),[-.08,.44,-.59,.28][k])
 for k in range(4):
  if not k or (j>1 and k==2 and j<10):drum(start+k*1.25,.104*intensity)
  if k!=3 or j not in [7,11]:lute(start+.28+1.25*k,root+[12,19,24,19][k],.073*intensity/(1+k*.27),-.4)
for i,(j,n) in enumerate([(0,69),(1.5,66),(2,62),(4,64),(5,66),(6.5,69),(8.75,71),(10,74),(11,76),(12.5,74),(13,71),(14,69),(16,66),(17.5,64),(19,62),(21,57),(22,59),(22.5,62),(24,66),(25,69),(26,71),(28,74),(29,76),(30,78),(32,76),(33,71),(34.5,69),(36,66),(37,64),(38,62),(40,69),(41.5,71),(42,74),(44,69),(45,66),(46,62)]):
 lute(.47+1.25*j,n,.102 if n>69 else .131,.25*np.cos(i*.91))
for a,n,d,g in [(1.6,62,3.25,.041),(10.34,69,1.95,.043),(11.8,71,1.28,.054),(12.72,74,3,.046),(15.5,76,2.24,.048),(17.51,74,3.67,.041),(30,62,2.73,.041),(32.4,66,1.85,.044),(34.04,69,3.65,.046),(47.7,71,1.92,.047),(49.12,69,2.43,.05),(51.2,66,2.22,.047),(53.15,64,1.89,.047),(54.77,62,4.06,.046)]:flute(a,n,d,g,1)
send(music)
for i in [0,1]:
 wind=.77+.18*sin(.139,t+i)+.12*sin(.49,t-i)
 air[:,i]=wind*(.014*noise(N,72,281)+.0041*noise(N,780,2380))
 for a,b in [(10.5,15.33),(44.75,50.33),(49.95,51.85)]:
  air[:,i]+=.013*window(t,a,b,.82)*(.67+.29*sin(1.31,t+i))*(noise(N,400,1100)+.4*noise(N,2400,5200))
for at in [2.75,4.1,9.64,11.4,12.16,17.74,20.23,22.25,25.5,27.23,31.41,36.17,38.9,41.16,45.86,47.77,51.34,54.1,56.4]:
 p=rng.uniform(-.8,.8)
 for k in range(2):
  u=lin(.22)
  x=sin(hz(rng.uniform(95,101)),u+.009*sin(3.5,u)+.0011*sin(10,u))
  put(fx,at+.24*k,x*np.sin(np.pi*u/u[-1])**3,.012,p)
for at in [6.13,7.68,9.18,28.12,30.24,31.53,40.3,41.95]:
 for k in [0,.18,.66,.84]:
  u=lin(.34)
  x=(sin(148,u)*.8+noise(len(u),213,1580)*.51)*np.exp(-u*16)*ramp(u/.004)
  put(fx,at+k,x,.027,.53*np.cos(at))
for at in [5.4,29.55,34.17,34.67,50.92]:
 u=lin(2.4);f=1587 if at<33 or at>50 else 735
 for k,a in [(1,.046),(1.01,.016),(2.73,.011),(4.21,.005)]:
  put(fx,at,sin(f*k,u)*np.exp(-u*(2+k))*ramp(u/.002),a,-.32)
for a,b in [(4.3,11.69),(27.73,34),(33.28,38.5),(41.52,44.8)]:
 put(fx,0,noise(N,53,177)*window(t,a,b,1.28),.023,.04)
for at in [6.6,8.2,29.14,36.3,41.44,48.4,51.7,53.43]:
 for j in range(9):
  u=lin(1);f=rng.uniform(106,244)
  x=np.sin(2*np.pi*(f*u+1.83*sin(2.2,u)))*window(u,0,.82,.36)
  put(fx,at+rng.random()*.78,x,.0038,rng.uniform(-.61,.61))
send(fx,.75)
def save(file,a):
 with wave.open(str(file),'wb') as w:
  w.setparams((2,2,sr,0,'NONE',''))
  w.writeframes((np.clip(a,-.99,.99)*32765).astype('<i2').tobytes())
fade=(ramp(t/.46)*ramp(t[::-1]/2.11))[:,None]
save(out/'artifacts/strings.wav',music*fade*2);save(out/'artifacts/town.wav',(fx+air)*fade*2)
mix=.94*np.tanh((music+air+fx)*fade*2.35)
save(out/'城墙上的北京.wav',mix)
print('peak and RMS',np.max(np.abs(mix)),np.sqrt(np.mean(mix**2)))
