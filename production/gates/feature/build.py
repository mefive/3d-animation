"""Compile a local extension of the shared wall renderer for the feature."""
from director import *
import subprocess as sp
parent=here.parents[1]/'walls'
def v(row):return 'V{'+','.join(str(float(r))+'f' for r in row)+'}'
source=(parent/'paint.mm').read_text()
settings=[]
for k,m in moves.items():
 light,center,r=m[-3:]
 settings.append(f' if(name=="{k}"){{ L=normalize({v(light)});O={v((*center,0))};radius={r}; }}')
source=source.replace(' V tx=normalize','\n'.join(settings)+'\n V tx=normalize')
source=source.replace('production/walls/light.metal','production/gates/feature/artifacts/reel.metal')
source=source.replace('float ft=f+((sub+.5f)/samples-.5f)*.32f;','float ft=f+((sub+.5f)/samples-.5f)*.46f;')
shader=(parent/'light.metal').read_text()
shader=shader.replace(' return mix(col,haze,coverage);','''
 float dusk=1.-smoothstep(.155,.34,c.light.z);
 float w=pow(max(0.,dot(ray,c.light.xyz)),6.);
 float3 colour=mix(float3(.48,.52,.61),float3(1.23,.78,.43),.24+.76*w);
 haze=mix(haze,colour,dusk);
 coverage=1.-(1.-coverage)*exp(-dst*(.00039+.0007*w)*dusk);
 return mix(col,haze,coverage);''')
shader=shader.replace(' return s;','''
 float tw=1.-smoothstep(.155,.34,c.light.z);
 float2 a=(d.xy/max(.09,d.z+.05))*float2(2.1,.9)+c.front.w*.009;
 float cirrus=fBm(a)*.8+.2*fBm(a*2.4);
 float3 warm=mix(float3(.97,.56,.29),float3(1.44,.96,.45),mu);
 float3 sunset=mix(warm,float3(.18,.29,.43),sqrt(smoothstep(-.08,.47,h)));
 sunset=mix(sunset,float3(.47,.39,.38)+.9*pow(mu,7.),smoothstep(.49,.72,cirrus)*.83);
 sunset+=float3(1.8,.88,.25)*(pow(mu,46.)+.6*pow(mu,300.)+5.*smoothstep(.99988,.999985,mu));
 float3 result=mix(s,sunset,tw);
 float3 horizon=mix(mix(float3(.445,.535,.592),float3(.970,.765,.554),pow(mu,4.)),mix(float3(.48,.52,.61),float3(1.23,.78,.43),.24+.76*pow(mu,6.)),tw);
 return mix(horizon,result,smoothstep(-.017,.085,d.z));''')
shader=shader.replace(' float3 col=albedo*',''' float dusk=1.-smoothstep(.155,.34,c.light.z);
 ambient*=mix(float3(1.),float3(.91,.91,.96),dusk);
 float3 col=albedo*''').replace('float3(1.94,1.345,.85)*angle','mix(float3(1.94,1.345,.85),float3(2.43,1.09,.36),dusk)*angle')
shader=shader.replace(' float2 f=uv-.5;', ''' float3 ray=normalize(rayFor(uv,c));
 float mu=max(dot(ray,c.light.xyz),0.f);
 float dusk=1.-smoothstep(.155,.34,c.light.z);
 float d=cd==0.?900.:c.eye.w/cd;
 float airy=(.27+.73*smoothstep(5.,93.,d))*dusk;
 col+=float3(.079,.040,.021)*airy*(pow(mu,19.)+.64*pow(mu,122.));
 float2 f=uv-.5;''')
(here/'artifacts/reel.metal').write_text(shader)
(here/'artifacts/reel.mm').write_text(source)
sp.run('clang++ -std=c++20 -fobjc-arc -O3 -DSIX_GATES -framework Metal -framework Foundation artifacts/reel.mm -o artifacts/reel'.split(),cwd=here,check=True)
