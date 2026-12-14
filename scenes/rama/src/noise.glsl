float hash21(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p); u=u*u*(3.-2.*u);
 return mix(mix(hash21(i),hash21(i+vec2(1,0)),u.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),u.x),u.y);
}
float fbm(vec2 p){
 float s=0.,a=.52;
 for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(1.65,1.19,-1.19,1.65)*p+7.11;a*=.49;}
 return s;
}
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float line(float x,float w){return 1.-smoothstep(w,w+max(.000001,fwidth(x)*.7),abs(x));}
float repeatDist(float x){return abs(fract(x+.5)-.5);}
vec3 finishColor(vec3 c){
 vec2 s=gl_FragCoord.xy/resolution-.5;
 c*=1.-.63*dot(s,s);
 c=1.-exp(-max(c,0.)*1.24);
 return pow(c,vec3(.85))+(hash21(gl_FragCoord.xy)-.5)*.022;
}
