varying vec3 P,N,local,coat;
uniform vec3 sun,flarePos;
uniform vec4 climate;
uniform float density;
uniform float kind,clockTime,dawn,flash;
// Polished metal, cut into slabs at several scales. All coordinates are in km.
vec3 panels(vec2 p){
 vec2 id=floor(p);
 float seed=hash21(id);
 vec2 q=fract(p)-.5;
 vec2 f=fwidth(p);
 vec2 seam=smoothstep(vec2(.48)-min(f,.24)*.42,vec2(.498),abs(q))*(1.-smoothstep(.1,.8,f));
 float groove=max(seam.x,seam.y);
 float details=hash21(floor(p*vec2(4,7)));
 float mark=step(.81,seed)*line(q.x-.31,.011)*step(abs(q.y),.26);
 return vec3(seed*.22+details*.08-groove*.35,mark,seed);
}
float ring(float x,float r,float w){return line(x-r,w);}
vec3 hull(vec3 p,vec3 n,vec3 v){
 float r=length(p.xy),a=atan(p.y,p.x)/6.2831853;
 float z=-p.z;
 bool end=abs(n.z)>.61;
 vec2 grid=end?vec2(a*156.,r*3.4):vec2(a*216.,z*1.23);
 vec3 m=panels(grid), m2=panels(grid*.25);
 float key=end?r:z;
 float band=line(repeatDist(key*.25),.015);
 float strip=line(repeatDist(key*1.5),.005);
 float rough=fbm(grid*.32)+.18*noise(grid*11.);
 float metal=.46+m.x+m2.x*.8+.25*rough-band*.21-strip*.16;
 if(end){
   metal-=.22*line(repeatDist(a*3.),.012)+.24*line(repeatDist(r*.72),.065);
   metal+=.2*line(repeatDist(r*4.),.036);
 }else{
   metal-=.3*line(repeatDist(a*12.),.012);
   metal*=1.-.4*line(repeatDist(z*.085+.06),.04);
 }
 float diffuse=max(0.,dot(n,sun));
 float glint=pow(sat(dot(reflect(-sun,n),v)),18.);
 float rim=pow(1.-abs(dot(n,v)),3.);
 float shadow=sat(.43+.55*n.y-.16*n.z);
 vec3 c=metal*(vec3(.049,.083,.124)*(.38+shadow)+vec3(1.,.774,.533)*diffuse*(.7+rough*.3));
 c+=vec3(.28,.39,.5)*rim*(.17+shadow*.17)*metal;
 c+=vec3(1.,.85,.68)*(glint*.42+pow(diffuse,9.)*.24)*rough;
 c+=vec3(.46,.76,1.)*(m.y*.13*step(.68,m2.z));
 if(end){
   c+=vec3(1.,.65,.29)*(.36*ring(r,1.14,.012)+.55*ring(r,.33,.006)+.35*ring(r,9.58,.009))*step(.17,fract(a*12.));
   c+=vec3(.4,.56,.7)*(.12/(.35+r*r*1.5))*(.4+m.x);
 }
 return c;
}
vec3 tunnel(vec3 p,vec3 n,vec3 v){
 float a=atan(p.y,p.x)/6.2831853;
 float z=-p.z;
 vec3 m=panels(vec2(a*48.,z*36.));
 float s=repeatDist(a*3.+.25);
 float l=repeatDist(z*6.);
 float lamp=exp(-37.*s)*(.15+.85*smoothstep(.04,.12,l));
 float head=pow(sat(dot(v,vec3(0,0,1))),5.)/(1.+distance(P,cameraPosition)*6.);
 float intensity=.48+m.x+.17*noise(p.xy*930.);
 vec3 c=intensity*vec3(.11,.17,.24)*(.63+head*2.+.6*abs(n.z));
 c+=vec3(.7,.85,1.)*(lamp*1.25+.28*exp(-l*14.))*intensity;
 c+=vec3(1.,.4,.09)*line(repeatDist(a*3.-.25),.003);
 if(abs(n.z)>.9){
  float r=length(p.xy);
  c+=vec3(1.,.61,.26)*(ring(r,.061,.00065)+.06*exp(-abs(r-.061)*110.));
  c+=vec3(.3,.66,.98)*line(repeatDist(a*3.),.004)*step(.01,r);
 }
 return c;
}
vec3 land(vec3 p,float u,float z){
 vec2 q=vec2(u,z);
 float terrain=fbm(q*.89);
 float ground=fbm(q*5.+terrain*2.);
 float block=hash21(floor(q*vec2(1.,2.)));
 float tiles=hash21(floor(q*vec2(6.,9.)));
 vec3 green=vec3(.022,.097,.073),rock=vec3(.48,.394,.22);
 vec3 c=mix(green,rock,smoothstep(.19,.87,ground*.55+terrain*1.15+block*.15-.475));
 c*=.44+.24*tiles+.46*noise(q*24.)+.28*ground;
 float zone=smoothstep(.45,.53,terrain);
 vec2 g=q*vec2(1.,1.5);
 float roads=max(line(repeatDist(g.x),.009),line(repeatDist(g.y),.011));
 float street=max(line(repeatDist(g.x*.25),.003),line(repeatDist(g.y*.25),.003));
 c*=1.-roads*.39;
 c*=.48+1.36*smoothstep(.27,.68,fbm(q*.45+vec2(.35,1.)));
 c+=vec3(.34,.47,.38)*exp(-abs(ground-.46)*35.)*.26;
 c+=vec3(.54,.44,.3)*street*(.14+.23*zone);
 c+=vec3(.52,.5,.44)*zone*step(.57,tiles)*.2;
 float river=abs(fbm(q*.86+.21)-.516);
 float channel=(1.-smoothstep(.002,.008,river))*smoothstep(.56,.74,terrain);
 c=mix(c,vec3(.017,.155,.195),channel);
 // Fine-scale detail for walking and low passes.
 float closeUp=1.-smoothstep(.15,1.75,distance(cameraPosition,P));
 if(closeUp>.001){
   vec2 tiles=q*116.;
   float grain=noise(tiles*19.);
   vec3 rock=mix(vec3(.13,.14,.16),vec3(.43,.42,.36),noise(tiles*.4));
   float gap=max(line(repeatDist(tiles.x),.003),line(repeatDist(tiles.y),.003));
   c=mix(c,rock*(.53+.52*grain)*(1.-.39*gap),.55*closeUp);
 }
 float coast=abs(z-25.)-5.;
 if(coast<0.){
  float ripple=fbm(q*vec2(5.,35.)+clockTime*.08);
  c=mix(vec3(.008,.108,.157),vec3(.057,.516,.534),terrain*ripple*2.);
  c+=vec3(.47,.72,.7)*exp(coast*6.)*(.25+ripple);
  vec3 n=normalize(vec3(-p.xy,0.)),tanU=vec3(n.y,-n.x,0.);
  float closeWater=1.-smoothstep(.4,3.6,distance(cameraPosition,P));
  vec2 d=vec2(cos(115.*u+78.*z+clockTime*2.2),cos(63.*u-140.*z+clockTime*2.7))*closeWater;
  d+=vec2(cos(16.*u+14.*z+clockTime*2.2),cos(12.*u-19.*z+clockTime*2.7))*.29;
  n=normalize(n+(tanU*(.18*d.x+.069*d.y)+vec3(0.,0.,.125*d.x-.154*d.y))*(.54+climate.x*.96)
                  +.18*vec3((noise(q*88.+clockTime)-.5)*closeWater,0.,ripple-.5));
  vec3 view=normalize(cameraPosition-P);
  vec3 reflected=reflect(-view,n);
  float fresnel=pow(1.-sat(dot(n,view)),3.);
  float streak=pow(sat(dot(reflected,normalize(vec3(.25,.63,-.74)))),74.);
  c+=fresnel*mix(vec3(.02,.06,.095),vec3(.20,.38,.46),ripple)+vec3(1.,.83,.56)*streak*2.;
  c+=vec3(.46,.71,.84)*closeWater*(.18+.66*climate.x)*smoothstep(.53,.74,ripple);
  c*=.67+.25*noise(q*24.+d)+.35*streak;
  c+=vec3(.61,.81,.9)*pow(sat(ripple*1.25),9.)*(.42+climate.x);
  c+=vec3(.81,.94,.97)*exp(-abs(coast)*23.)*ripple;
  vec3 ice=vec3(.48,.77,.89)*(.62+ground*.65)+vec3(.6)*exp(-abs(terrain-.5)*120.);
  c=mix(c,ice,smoothstep(.0,.82,climate.y*1.47-terrain));
 
 }
 return c;
}
void main(){
 vec3 p=local,n=normalize(N),v=normalize(cameraPosition-P);
 if(!gl_FrontFacing)n=-n;
 float dist=length(cameraPosition-P);
 vec3 c;
 if(kind==0.){
   c=hull(p,n,v);
 }else if(kind==1.){
   c=tunnel(p,n,v);
 }else if(kind==2.){
   c=coat*(.14+.73*max(0.,dot(n,sun)))+vec3(.025,.046,.068);
   if(coat.r>1.||coat.b>1.)c=coat;
 }else{
   float az=atan(p.x,-p.y)/6.2831853;
   float u=az*50.26548,z=-p.z;
   float du=repeatDist(3.*az+.5)*16.755;
   float section=smoothstep(2.8,3.15,z)*(1.-smoothstep(47.,47.4,z));
   float sea=1.-smoothstep(4.83,5.,abs(z-25.));
   float canal=section*(1.-sea);
   float scatter=exp(-du*1.18)*section;
   vec3 light=vec3(1.,.689,.317);
   vec3 glow=vec3(0.);
   float lit=smoothstep(0.,1.,sat(dawn*1.55-z*.011));
   if(kind==3.){
     c=land(p,u,z);
     c*=.94+.35*noise(vec2(u*.43,z*.38))+.16*noise(vec2(u,z)*12.);
     c*=1.-.78*line(du,.17)*canal;
     glow=light*(4.4*line(du,.064)+1.7*line(du-.137,.008))*canal;
     glow+=light*(1.3*exp(-du*7.2)+.26*exp(-du*1.2))*canal;
     glow+=light*sea*exp(-du*3.)*(.22+.55*noise(vec2(u,z)*32.));
     float lane=line(repeatDist(az*6.),.0022);
     glow+=light*(.21*lane+.08*line(repeatDist(z*.22),.002))*canal;
     c*=1.-.3*exp(-sq((z-4.)*.85))*line(repeatDist(az*3.),.054);
   }else if(kind==4.){
     float r=length(p.xy);
     c=vec3(.22,.26,.28)*(.63+panels(vec2(az*120.,r*4.)).x);
     c+=vec3(.18)*line(repeatDist(r*1.7),.026);
     glow=light*(.51*line(repeatDist(r*.6),.005)+.55*line(repeatDist(az*12.),.002));
   }else{
     float d=dot(n,normalize(vec3(-.28,.76,.56)));
     float sky=dot(n,normalize(vec3(-p.xy,.05)));
     c=coat*(.39+.47*max(0.,sky)+.95*max(d,0.));
     if(kind==6.){
       vec3 pan=panels(vec2(p.z*39.,(p.x+p.y)*37.));
       c*=.50+pan.x+noise(p.xy*470.)*.29;
       if(dist<.25){
         vec2 panel=vec2((p.x+p.y)*165.,p.z*105.);
         c+=vec3(.052,.095,.126)*(.12+noise(panel*1.7))*(1.-smoothstep(.02,.22,dist));
         c*=.72+panels(panel).x+.34*noise((p.xy+p.z)*6000.);
       }
     }
     if(kind==5.){
      vec2 st=vec2((p.x+p.y)*7.,p.z*9.);
      vec2 facade=vec2((p.x+p.y)*137.+p.z*83.,length(p.xy)*69.);
      float slot=line(repeatDist(facade.x),.019);
      float joint=line(repeatDist(facade.y),.015);
      c*=.57+.32*noise(facade*.18)+.28*hash21(floor(facade))-.27*joint-.32*slot;
      c+=vec3(.35,.45,.55)*pow(1.-abs(dot(n,v)),5.)*.51;
      vec3 metal=panels(st);
      c*=.74+metal.x;
      float windows=line(repeatDist(p.z*58.),.057)*step(.73,hash21(floor(st*5.)));
      glow=vec3(1.,.72,.36)*windows*.91;
      c*=.55+.8*max(0.,dot(n,normalize(vec3(.2,-.33,1.))));
      c+=vec3(.21,.15,.076)*pow(sat(dot(reflect(-v,n),normalize(vec3(.13,.88,-.32)))),4.);
     }
     if(coat.r>1.||coat.b>1.){glow=coat;c=vec3(.12);}
   }
   vec3 normalLight=c*(vec3(.72,.89,1.)+light*scatter*.77)+glow;
   float f=flash/(1.+.13*dot(P-flarePos,P-flarePos));
   vec3 emergency=vec3(.012,.023,.042)+glow*vec3(.005,.009,.019);
   if(kind>4.&&max(coat.r,coat.b)>1.)emergency+=coat*.26;
   emergency+=c*(.045+.68*exp(-2.*dist));
   c=mix(emergency,normalLight,lit)+vec3(1.,.71,.39)*f*(c*6.+.27);
   // Exponential air extinction, with a cool core where many km of air overlap.
   float haze=1.-exp(-density*((.020+.116*climate.x)*dist+.00048*dist*dist));
   if(z>=29.999&&z<=30.001&&kind==3.){
     float y=length(p.xy);
     c=mix(c,vec3(.19,.24,.26)*(.48+fbm(vec2(u*14.,y*52.))),lit);
     c+=lit*vec3(.8,.6,.29)*line(repeatDist(u*3.),.007)*line(repeatDist(y*20.),.016);
   }
   vec3 air=mix(vec3(.063,.132,.21),vec3(.48,.692,.825),smoothstep(5.,38.,dist));
   air+=light*scatter*.36;
   c=mix(c,mix(vec3(.003,.008,.018),air,lit),haze);
   c+=lit*light*.082*exp(-du*.81)*smoothstep(3.,10.,dist);
   c=mix(c,c*vec3(.36,.48,.65)+vec3(.017,.028,.04),climate.x*.85);
   c+=vec3(.59,.77,1.)*climate.z*(.35+.5*haze);
   c+=vec3(1.,.36,.09)*climate.w*glow*.31;
   if(dist<.2)c+=vec3(.08,.13,.16)*(1.-lit)*exp(-dist*18.);
 
 }
 gl_FragColor=vec4(finishColor(c),1.);
}
