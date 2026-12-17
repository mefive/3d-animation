"""72 bars in D, 96 bpm. Write independent MIDI parts in sample time, no live output."""
import math,random,subprocess as sp
from director import here
bank=here/'artifacts'
sr=48000
events=[]
R=random.Random(1851)
def msg(t,command,b,c):
 events.append((round((t+.16)*sr),command,b,c))
def control(ch,t,num,value):
 msg(t,176+ch,num,max(0,min(127,round(value))))
# Program, volume, balance. General MIDI is zero based.
parts=[(48,82,37),(49,86,74),(42,81,80),(60,93,53),(57,61,81),(56,61,60),(45,91,42),(46,82,91),(73,85,68),(0,64,66),(47,83,72),(52,58,81),(68,68,58),(43,83,83),(48,85,64),(58,68,61)]
for c,(pg,vol,pan) in enumerate(parts):
 if c!=9:msg(-.15,192+c,pg,0)
 control(c,-.135,7,vol);control(c,-.135,10,pan)
 control(c,-.13,91,18)
def note(c,b,n,d,v=75):
 t=b*.625+R.uniform(-.009,.009);n=int(n)
 assert 15<n<107,(n,c)
 msg(t,144+c,n,min(120,int(v+R.uniform(-3,3))))
 msg(t+d*.625,128+c,n,0)
# The open fifths give way to a moving bass. Long phrases resolve back onto D.
harmony={
 'd':(38,45,50,53,57,62),'b':(34,41,46,50,53,57),'f':(29,36,45,48,53,57),
 'c':(36,43,48,52,55,62),'g':(31,38,46,50,55,58),'a':(33,40,45,50,52,57),
 's':(34,41,48,50,53,60),'D':(38,45,50,54,57,62)}
# 0 intro, 6 east reveal, 16 road, 26 north, 36 drum climax, 46 street, 56 sunset, 66 reprise.
changes='ddscad'+'ddbcfcbgad'+'dbfcdsbcad'+'gfcdgbfcba'+'ddbsfcgbad'+'ffcdsbgcad'+'gbfdcabfca'+'bfcadD'
assert len(changes)==72
levels=[.20,.31,.5,.77,1,.84]+[.60,.56,.77,.9,.71,.81,.86,.9,1,.79]+[.48,.57,.62,.74,.79,.69,.58,.60,.63,.71]+[.61,.72,.85,.91,.93,.72,.65,.63,.77,.97]+[.72,.83,.95,.99,1,.92,1,.9,.93,.83]+[.32,.41,.57,.57,.71,.75,.8,.83,.92,.86]+[.72,.77,.53,.48,.38,.48,.51,.64,.79,.94]+[1,1,1,.92,.85,.53]
for j,ch in enumerate(changes):
 H=harmony[ch];base=4*j;e=levels[j];v=64+e*27
 power=j in [3,4,8,9,12,13,14,28,29,30,35,37,38,39,40,41,42,43,44,54,55,64,65,66,67,68,69,70]
 for c in (0,1,3,4,5,11,14,15):
  for i in range(32):
   u=i/32
   w=levels[j]+(levels[min(j+1,71)]-e)*u
   amp=(26+84*w)*(.93-.09*math.cos(math.pi*2*u))
   if j>69:amp*=max(0,min(1,(71.87-j-u)/1.54))
   control(c,2.5*(j+u),11,amp)
 for idx in (1,2,3):
  note(1,base+(idx-1)*.014,H[idx],3.89,v-11)
 if j not in [0,46,47,60]:
  note(0,base,H[4]+12,3.83,55+e*22)
  note(0,base+.052,H[5]+12,3.81,54+e*21)
 if j in [3,4,5,12,13,28,30,38,39,40,41,42,43,44,64,65,66,67,68,69,70,71]:
  for n in H[3:5]:note(11,base,n+12,3.88,v-15)
 if j not in (46,60):note(13,base,H[0]-12 if H[0]>=36 else H[0],3.82,58+e*32)
 if power:
  for c,n in [(4,H[0]+12),(4,H[1]+12),(15,H[0])]:
   note(c,base,n,1.58,v-11)
   if j not in (3,4,70):note(c,base+2.51,n,1.28,v-17)
 if e>.63 and j<71:
  # Bowed ostinato, double the last offbeat in the ascent.
  for i,k in enumerate([0,1,2,1,0,1,3,1]):
   at=base+i*.5
   note(2,at,H[k],.34 if i%2 else .44,(82 if i%4==0 else 65)*e+10)
   if power:
    note(14,at,H[k]+12,.275,81 if i%2==0 else 61)
   if j in (14,35,38,41,65,66,67) and i in (3,7):
    note(14,at+.25,H[2]+12,.16,61)
 if 16<=j<26 or 46<=j<55 or 58<=j<65:
  for i,k in enumerate([0,2,4,3,1,3,5,4]):
   if i!=6 or j%2==0:note(6,base+i*.5,H[k]+12,.34,(83 if i%2==0 else 62)*(.63+.39*e))
 if j in (3,6,10,16,21,26,30,36,38,42,46,50,54,58,60,64,66,68,70):
  for i in range(9):note(7,base-.69+.084*i,H[1+i%4]+12*(i//4),1.31,52+i*3)
 if power or j in (0,2,6,7,26,36,59):
  note(10,base,H[0],1.38,88 if power else 66)
  if power:note(10,base+2.48,H[1],.81,78)
 if j in (3,12,26,38,42,54,66,68,70):note(9,base,49,2,61)
# Interlocking four-bar calls for horns and winds, in beats relative to cue.
A=[(0,62,2.58),(2.75,65,.95),(4,67,1.4),(5.5,69,4.25),(10,67,1),(11,65,.89),(12,62,3.55)]
B=[(0,69,1.41),(1.5,72,.43),(2,74,3.76),(6,72,1.3),(7.5,69,2.03),(10,67,1.39),(11.5,65,2.11),(14,62,1.63)]
C=[(0,62,.62),(.75,65,.62),(1.5,67,.44),(2,69,1.8),(4,67,.69),(5,65,.69),(6,62,2.41),(9,60,.74),(10,62,1.28),(11.5,65,.48),(12,67,2.72),(15,69,.7)]
D=[(0,74,3.35),(3.5,72,1.26),(5,69,2.7),(8,65,1.41),(9.5,67,1.41),(11,69,.73),(12,62,3.29)]
def play(ch,j,melody,shift=0,vel=80):
 for b,n,d in melody:
  note(ch,j*4+b,n+shift,d,vel+(6 if b%4==0 else -2))
play(3,0,[(.3,50,3.4),(4,57,3.46),(8,60,2.44),(11,62,5.7),(17,57,4)],0,76)
play(3,6,A,-12,90);play(8,10,B,0,71);play(3,12,A,-12,93)
play(12,16,C,0,67);play(8,20,A,12,62);play(3,22,D,-12,79)
play(3,26,A,0,85);play(3,30,B,-12,94);play(8,32,D,0,74)
play(3,36,A,-12,105);play(3,40,B,-12,101);play(5,38,A,0,85)
play(5,42,D,0,90);play(3,44,[(0,53,1.31),(1.5,55,1.3),(3,57,2.6),(6,50,1.5)],0,85)
play(12,46,C,0,72);play(8,50,B,0,72);play(3,52,A,-12,94)
play(3,56,D,-12,87);play(8,60,A,0,68);play(3,62,A,-12,97)
play(5,66,B,0,91);play(3,66,B,-12,106)
for c in [3,5]:
 play(c,70,[(0,62,6.6)],0,89)
note(3,280,57,6.8,88)
note(3,280,50,6.8,91)
events.sort()
data=''.join('%d %d %d %d\n'%e for e in events)
(bank/'score.events').write_text(data)
with (bank/'concert.f32').open('wb') as out:
 sp.run([str(bank/'orchestra'),'181'],input=data.encode(),stdout=out,check=True)
print(len(events),'events')
