#include <metal_stdlib>
using namespace metal;
struct Scene {
 float4 eye,front,right,up,light,shadowX,shadowY,shadowZ,extra,offset;
};
struct Vertex { packed_float3 p;uint rgba; };
struct Model { float4 xyzr; float4 dims; };
struct V {float4 clip [[position]];float3 world;float4 color [[flat]];float3 loc;float3 theta;};
float hash(float2 p){
 float3 v=fract(p.xyx*.1031);
 v+=dot(v,v.yzx+33.33);
 return fract((v.x+v.y)*v.z);
}
float noise(float2 p){
 float2 a=floor(p);float2 b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+float2(1,0)),b.x),mix(hash(a+float2(0,1)),hash(a+1),b.x),b.y);
}
float fBm(float2 p){
 float a=0.,w=.55;
 for(int i=0;i<5;i++){
  a+=noise(p)*w;p=float2(1.78*p.x-1.03*p.y,1.03*p.x+1.78*p.y)+12.44;w*=.48;
 }
 return a;
}
float3 sunUV(float3 p,constant Scene& c){
 return float3(dot(c.shadowX,float4(p,1)),dot(c.shadowY,float4(p,1)),dot(c.shadowZ,float4(p,1)));
}
float4 project(float3 p,constant Scene& c){
 float3 a=p-c.eye.xyz;
 float z=dot(a,c.front.xyz);
 return float4(dot(a,c.right.xyz)*c.right.w+z*c.offset.x,dot(a,c.up.xyz)*c.up.w+z*c.offset.y,c.eye.w,z);
}
inline V sceneVertex(Vertex v,Model m,constant Scene& c){
 float3 l=v.p;
 int type=v.rgba>>24;
 float4 color=float4(float3(v.rgba&255,(v.rgba>>8)&255,(v.rgba>>16)&255)/255.f,float(type));
 float time=c.front.w;
 float3 t=m.xyzr.xyz;
 float co=cos(m.xyzr.w),si=sin(m.xyzr.w);
 if(type==8){
  float q=sin(5.7*time+m.xyzr.x)*sign(l.x);
  l.y+=q*(max(.89-l.z,0.)*.36-(abs(l.x)>.176?max(0.,1.35-l.z)*.35:0.));
  l.z+=.028*sin(time*11.4+2.*t.x)+max(.63-l.z,0.)*.16*max(0.,sin(time*5.7+t.x+1.57)*sign(l.x));
 }
 if(type==7)l.z+=abs(l.x)*.59*sin(26.*time+t.y*7.);
 l*=m.dims.xyz;
 t.xy+=float2(-si,co)*m.dims.w*time;
 float3 p=t+float3(co*l.x-si*l.y,si*l.x+co*l.y,l.z);
 if(type==5){
  float w=sin(1.7*time+p.y*.79+p.z*.244)+.44*sin(2.1*time-p.x*1.133);
  p.xy+=float2(.038,.018)*w;
 }
 V o;o.clip=project(p,c);o.world=p;o.color=color;o.loc=l;o.theta=float3(co,si,hash(floor(t.xy*1.21)));
 return o;
}
vertex V mainVS(const device Vertex *v[[buffer(0)]],const device Model *m[[buffer(1)]],constant Scene& c[[buffer(2)]],uint i[[vertex_id]],uint k[[instance_id]]){
 return sceneVertex(v[i],m[k],c);
}
vertex float4 shadowVS(const device Vertex *v[[buffer(0)]],const device Model *m[[buffer(1)]],constant Scene& c[[buffer(2)]],uint i[[vertex_id]],uint k[[instance_id]]){
 float3 p=sceneVertex(v[i],m[k],c).world;
 return float4(sunUV(p,c),1.);
}
vertex float4 fullVS(uint i[[vertex_id]]){
 return float4(float2((i<<1)&2,i&2)*2.-1.,0.,1.);
}
float3 fog(float3 col,float3 ray,float dst,float h,constant Scene& c){
 float mu=max(dot(ray,c.light.xyz),0.f);
 float3 haze=mix(float3(.445,.535,.592),float3(.970,.765,.554),pow(mu,4.));
 float coverage=1.-exp(-max(0.,dst-24.)*c.extra.z*(.60+.44*exp(-max(h,0.)*.036)));
 if(c.light.w>2000.)coverage*=.3+.84*smoothstep(9300.,19000.,dst);
 else coverage=max(coverage,smoothstep(260.,1190.,dst)*.88);
#ifdef SIX_GATES
 coverage=max(coverage,smoothstep(275.,810.,dst));
 haze=mix(haze,float3(.81,.762,.669),smoothstep(220.,800.,dst));
#endif
 return mix(col,haze,coverage);
}
float3 sky(float3 d,constant Scene& c){
 float h=max(.0,d.z);
 float3 blue=mix(float3(.87,.78,.673),float3(.140,.336,.573),sqrt(smoothstep(.0,.66,h)));
 float mu=clamp(dot(d,c.light.xyz),0.,1.);
 float shine=pow(mu,13.);
 float2 p=d.xy*2.4/max(.12,h+.08)+c.front.w*float2(.004,.002);
 float cloud=smoothstep(.48,.716,fBm(p))*smoothstep(.045,.36,h);
 float3 s=mix(blue,float3(1.21,1.14,1.02),cloud*.72);
 s+=float3(1.4,.84,.36)*(.39*pow(mu,4.)+.36*shine+.84*pow(mu,137.)+2.9*pow(mu,1194.));
 return s;
}
float3 rayFor(float2 uv,constant Scene& c){
 float2 q=uv*float2(2,-2)+float2(-1,1)-c.offset.xy;
 return c.front.xyz+c.right.xyz*q.x/c.right.w+c.up.xyz*q.y/c.up.w;
}
fragment half4 skyFS(float4 sc[[position]],constant Scene& c[[buffer(2)]]){
 float3 d=normalize(rayFor(sc.xy*c.extra.xy,c));
 return half4(half3(sky(d,c)),1.h);
}
float shadow(float3 p,float3 N,constant Scene& c,depth2d<float> lightMap){
 constexpr sampler cmp(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::greater_equal);
 float3 q=sunUV(p,c);
 float2 uv=q.xy*float2(.5,-.5)+.5;
 float k=max(abs(q.x),abs(q.y));
 if(k>1.||q.z<0.||q.z>1.)return 1.;
 float e=1./float(lightMap.get_width());
 float bias=(1.+1.25*(1.-abs(dot(c.light.xyz,N))))*e*.45;
 float oc=0.;
 for(int x=-1;x<=1;++x)for(int y=-1;y<=1;++y)oc+=lightMap.sample_compare(cmp,uv+float2(x,y)*e,q.z+bias);
 return mix(oc/9.,1.,smoothstep(.88,1.,k));
}
fragment half4 mainFS(V o[[stage_in]],constant Scene& c[[buffer(2)]],depth2d<float> sun[[texture(0)]],texture2d<half> refl[[texture(1)]]){
 float3 p=o.world;
 int type=int(o.color.a);
 float3 dx=dfdx(p),dy=dfdy(p);
 float3 N=normalize(cross(dx,dy));
 float3 Vw=c.eye.xyz-p;
 float dist=max(.0001,length(Vw));Vw/=dist;
 if(dot(N,Vw)<0)N=-N;
 if(c.extra.w<0&&p.z<-2.5)discard_fragment();
 float3 base=o.color.rgb;
 float3 albedo=base*base;
 float sunAmount=shadow(p,N,c,sun);
 float spec=0.,oc=1.;
 float3 L=c.light.xyz;
 float time=c.front.w;
 if(type==6){
  float2 uv=o.clip.xy*c.extra.xy;
  float2 st=p.xy+float2(.36,.16)*time;
  float w=noise(st*float2(.96,4.43))-.5;
  float k=noise(st*float2(.22,.94)+.27*time)-.5;
  float2 slope=float2(w+.52*k,noise(st*float2(1.64,6.2)-time*.62)-.5);
  slope*=.096/(1.+.008*dist);
  constexpr sampler sm(coord::normalized,address::clamp_to_edge,filter::linear);
  float3 reflected=c.extra.w>0?float3(refl.sample(sm,clamp(uv+slope*float2(.48,.97),0.,1.)).rgb):float3(.39,.53,.58);
  float3 n=normalize(float3(slope,1.));
  float fresnel=.12+.7*pow(1.-saturate(dot(Vw,n)),3.);
  float3 out=mix(float3(.041,.132,.119)*(.81+.36*k)*(.51+.49*sunAmount),reflected,fresnel);
  out+=float3(5.2,3.7,1.56)*sunAmount*pow(saturate(dot(reflect(-Vw,n),L)),512.);
  return half4(half3(fog(out,-Vw,dist,p.z,c)),1.h);
 }
 float fp=max(length(dx),length(dy));
 float3 nabs=abs(N);
 float2 st=nabs.z>.72?p.xy:float2(nabs.x>nabs.y?p.y:p.x,p.z);
 float detail=1.-smoothstep(.06,.27,fp);
 float broad=noise(st*.426)+.62*noise(st*1.835)-.81;
 float grit=(noise(st*12.43)-.5)*(1.-smoothstep(.072,.39,fp));
 broad*=1.-smoothstep(.4,2.,fp);
 if(type==1||type==11){
  float2 q=st/(type==1?float2(.48,.144):float2(.81,.414));
  if(nabs.z>.74)q=st/float2(.495,.312);
  q.x+=.5*(floor(q.y)-2.*floor(.5*q.y));
  float2 local=fract(q);
  float wear=hash(floor(q));
  float2 edges=min(local,1.-local);
  float mortar=max(1.-smoothstep(.003,.021,edges.x),1.-smoothstep(.02,.067,edges.y));
  float occ=detail*mortar;
  float patches=fBm(st*.16);
  float dirt=(type==1?1.:.33)*(1.-smoothstep(0.,2.7,p.z));
  albedo*=max(.17,.98+.46*broad+.19*grit*detail+.36*(wear-.5)*detail+.66*(patches-.52)-.32*dirt);
  albedo=mix(albedo,albedo*.52+float3(.055,.058,.048),occ);
  float moss=smoothstep(.58,.81,patches+.17*grit+.11*dirt)*.42;
  albedo=mix(albedo,float3(.069,.08,.043),moss);
  N=normalize(N+float3(.029*grit,.042*broad,(1.-nabs.z)*detail*((local.y<.5?1.:-1.)*mortar*.44+.12*grit)));
  oc=1.-.4*exp(-max(0.,p.z)*2.);
 }else if(type==4||type==9){
  float d=noise(p.xy*.037);
  float field=mix(hash(floor(p.xy/float2(41,53))),.5,smoothstep(1.,6.,fp));
  albedo*=.70+.34*d+.26*broad+.22*grit+.25*field;
  if(type==4&&base.r>.55&&base.g>.51){
   float grass=smoothstep(.25,.69,d+.33*broad+.06*grit);
   albedo*=mix(float3(.71,.70,.64),float3(.40,.57,.23),grass);
  }
  if(type==9)albedo*=.7+.53*noise(p.xy*.24);
  if(dist>1600)albedo*=.81+.29*field;
 }else if(type==5){
  albedo*=.76+o.theta.z*.26+grit*.27+smoothstep(0.,10.,p.z)*.38;
  oc=.55+.45*smoothstep(0.,7.,p.z);
 }else if(type==2){
  albedo*=.86+.25*grit+.42*broad;
  spec=.21*pow(saturate(dot(N,normalize(Vw+L))),32.);
 }else if(type==3){
  albedo*=.86+.28*broad+.2*grit;
 }else if(type==10)spec=.53*pow(saturate(dot(N,normalize(Vw+L))),41.);
#ifdef SIX_GATES
 // Broken road margins, wheel polish, mud and scuffed timber under the eaves.
 if(type==4 && base.r<.55){
  float2 uv=float2(dot(float2(o.theta.y*-1.,o.theta.x),o.loc.xy),o.loc.x);
  float pos=abs(uv.x+.08*sin(st.x*.16+st.y*.17)+.073*grit);
  float f=smoothstep(3.2,8.2,pos);
  float ruts=(1.-smoothstep(.0,.074,abs(abs(pos-2.2)-.71)))*detail;
  float stain=fBm(st*float2(.34,.073));
  albedo*=1.07+.29*stain-.14*ruts+.27*detail*grit+.23*(noise(st*4.)-.5)*detail;
  albedo=mix(albedo,albedo*float3(1.24,1.05,.85),f*.74);
 }
 if(type==3){
  float worn=smoothstep(.34,.76,fBm(st*float2(3.1,.71))+.25*grit);
  albedo=mix(albedo,float3(.176,.134,.095),.34*worn);
 }
 if(type==2)albedo*=.93+.18*noise(st*.4)+.19*broad;
 if(type==1||type==11){
  float runoff=noise(st*float2(2.1,.12))*.71+noise(st*float2(5.71,.37))*.29;
  albedo*=.86+.24*runoff+.16*grit;
 }
 if(type==4 && base.r>.55)albedo*=1.01+.42*(fBm(st*1.36)-.53)+.23*grit;
#endif
 float angle=max(0.f,dot(L,N));
 if(type==5)angle=.21+.79*abs(dot(L,N));
 float3 ambient=mix(float3(.19,.131,.108),float3(.312,.38,.478),N.z*.48+.52);
 if(type==1||type==3){
  float stain=smoothstep(.42,.84,noise(st*float2(2.,.29))*.71+.29*noise(st*float2(5.,.3)));
  albedo*=1.-.26*stain;
  if(type==1)albedo*=.76;
  if(type==3)albedo=mix(albedo,float3(.108,.083,.052),.18+.43*stain);
 }
 float3 col=albedo*(ambient*oc+float3(1.94,1.345,.85)*angle*sunAmount);
 col+=float3(1.22,.91,.57)*spec*sunAmount;
 if(c.light.w>2000.){
  float clouds=fBm(p.xy*.00047+float2(.001,-.005)*time);
  col*=.51+.68*smoothstep(.18,.65,clouds);
  float glow=fBm(p.xy*.00062+float2(.011,0)*time);
  col+=float3(.066,.061,.047)*smoothstep(.48,.83,glow);
 }
 if(type==0&&max(base.x,max(base.y,base.z))<.14)col*=.3;
 return half4(half3(fog(col,-Vw,dist,p.z,c)),1.h);
}
fragment half4 postFS(float4 sc[[position]],constant Scene& c[[buffer(2)]],texture2d<half> color[[texture(0)]],depth2d<float> dep[[texture(1)]]){
 uint2 px=uint2(sc.xy);
 float3 col=float3(color.read(px).rgb);
 float cd=dep.read(px);
 float2 uv=sc.xy*c.extra.xy;
 if(cd>0.){
  float z=c.eye.w/cd;
  float ao=0.;
  float r=clamp(1.78*c.up.w/max(z,.1)/c.extra.y,4.,54.);
  float2 dr=float2(.83,.56);
  for(int i=0;i<7;i++){
   float2 delta=round(dr*(.17+.13*i)*r);
   float d1=c.eye.w/max(.000001,dep.read(uint2(clamp(sc.xy+delta,0.,1./c.extra.xy-1.))));
   float d2=c.eye.w/max(.000001,dep.read(uint2(clamp(sc.xy-delta,0.,1./c.extra.xy-1.))));
   float bias=.0012*z+.015;
   float f1=smoothstep(bias,3.*bias,z-d1)*(1.-smoothstep(1.,5.+bias*4.,z-d1));
   float f2=smoothstep(bias,3.*bias,z-d2)*(1.-smoothstep(1.,5.+bias*4.,z-d2));
   ao+=max(f1,f2)*(1.-smoothstep(0.,bias*6.,max(d1,d2)-z))+.33*min(f1,f2);
   dr=float2(.13*dr.x-.991*dr.y,.991*dr.x+.13*dr.y);
  }
  col*=1.-min(.55,.128*ao);
 }
 float2 f=uv-.5;
 col*=1.16*(1.-.42*dot(f,f));
 col=max(col-float3(.003),0.);
 float3 a=col*(2.27*col+.18)/(col*(2.14*col+.81)+.20);
 a=mix(float3(dot(a,float3(.24,.67,.09))),a,.88);
 float3 out=pow(saturate(a),float3(.501));
 out+=float3(.009,.014,.021)*(1.-out);
 out+=(hash(sc.xy+c.front.w)-.5)*.009;
 return half4(half3(out*c.offset.z),1.h);
}
fragment half4 copyFS(float4 sc[[position]],texture2d<half> tex[[texture(0)]]){
 return half4(tex.read(uint2(sc.xy)).rgb,1.h);
}
