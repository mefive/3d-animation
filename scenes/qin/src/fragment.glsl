#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 eye;
uniform sampler2D grain;
uniform float time;
uniform mediump int mode;
varying vec3 color,point;
float n(vec2 p){return texture2D(grain,p/256.).r;}
float fbm(vec2 v){return n(v)*.49+n(v*2.06)*.26+n(v*4.15)*.15+n(v*8.35)*.10;}
vec3 mist(vec3 ray){
  float a=pow(max(0.,dot(ray,normalize(vec3(-.21,.38,-1.)))),5.);
  return mix(vec3(.093,.179,.233),vec3(.53,.735,.804),a);
}
void main(){
  float d=length(point);
  vec3 ray=point/d;
  vec3 p=eye+point;
  if(mode>=5&&mode<8){
    float r=length(gl_PointCoord-.5)*2.;
    float flicker=.82+.18*sin(1.7*time+point.y*93.);
    if(mode==5){
      gl_FragColor=vec4(mix(vec3(.65,.83,1.),vec3(1.,.79,.43),color.y)*flicker*(1.-smoothstep(.0,1.,r)),1.);
    }else{
      float strength=(exp(-r*5.)*.7+exp(-r*18.)*1.8+max(0.,.08-r*.08))*color.y*flicker;
      gl_FragColor=vec4(vec3(1.35,.67,.23)*strength*exp(-d*(mode==6?.0016:.005)),1.);
    }
    return;
  }
  vec3 fog=mist(ray);
  if(mode==8){
    vec2 v=ray.xz/(.51+max(0.,ray.y));
    float clouds=fbm(v*6.+time*.003)+.16*fbm(v*53.);
    float veil=exp(-max(0.,ray.y)*3.5);
    vec3 sky=mix(vec3(.018,.044,.064),fog,veil);
    sky+=fog*(clouds-.52)*.67;
    float shaft=pow(max(0.,dot(ray,normalize(vec3(-.17,.62,-1.)))),23.);
    sky+=vec3(.46,.7,.83)*shaft*(.7+.5*n(v*vec2(65.,3.)));
    gl_FragColor=vec4(sky,1.);return;
  }
  vec2 uv=vec2(p.x+p.z*.619,p.z*.33+p.y);
  float tex=fbm(uv*1.6);
  vec3 c=color*(.53+tex*.93);
  if(mode==1){
    vec2 s=p.xz*vec2(.087,.352);
    float wave=fbm(s+vec2(0.,time*.6))+.14*n(s*2.-time*.38);
    float glint=pow(max(.0,1.-abs(ray.x+.18+wave*.24)),8.);
    c=mix(vec3(.19,.32,.4),vec3(.74,.89,1.),smoothstep(.29,.86,wave));
    c+=glint*.38+smoothstep(.77,.91,wave)*vec3(.55,.46,.32);
  }else{
    if(p.y>199.&&p.z>527.&&abs(p.x)<23.){
      vec3 q=vec3(abs(p.x)-14.,p.y-207.,mod(p.z-527.,12.)-6.);
      c*=.41;
      c+=vec3(1.,.45,.12)*(.07+color)*33./(9.+dot(q,q));
      c*=.84+.2*tex;
    }
    if(p.y>80.&&p.y<173.&&abs(p.x)<124.&&abs(p.z)<82.){
      vec2 art=abs(fract(uv*.23)-.5);
      float filigree=smoothstep(.415,.45,max(art.x,art.y))+.78*step(.43,fract(length(art)*3.));
      c+=filigree*vec3(.134,.077,.018)*tex;
    }
    if(color.r>.95)c+=vec3(.36,.09,.02);
  }
  if(mode==9){
    c*=.59+fbm(uv*vec2(.19,.06));
    fog*=.63+smoothstep(270.,800.,d)*.46;
    fog*=.58+.48*fbm(p.xz*.012+time*.007);
    fog+=vec3(.045,.105,.13)*exp(-abs(p.y-46.)*.009);
  }
  float density=.00064+.00064*max(0.,1.-p.y*.009);
  if(mode==9)d*=1.22;
  float haze=1.-exp(-density*max(0.,d-50.));
  if(p.y<74.)haze+=.28*(1.-smoothstep(10.,74.,p.y))*smoothstep(.25,.82,fbm(p.xz*.019+time*.011))*smoothstep(25.,250.,d);
  c=mix(c,fog,min(.99,haze));
  gl_FragColor=vec4(c,1.);
}
