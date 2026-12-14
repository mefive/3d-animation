varying vec3 ray;
uniform vec3 sun;
float stars(vec2 p,float threshold){
 vec2 id=floor(p);
 float n=hash21(id);
 float size=.032+.18*pow(hash21(id+6.),6.);
 vec2 d=(fract(p)-.2-.6*vec2(hash21(id+4.),hash21(id+3.)));
 float e=max(fwidth(p.x),fwidth(p.y));
 return step(threshold,n)*exp(-dot(d,d)/(size*size+.17*e*e))*min(1.,size*2.4/e);
}
void main(){
 vec3 d=normalize(ray);
 vec2 p=vec2(atan(d.x,d.z),asin(d.y));
 float band=abs(dot(d,normalize(vec3(-.5,.75,.2)))+.052);
 vec2 q=p*4.;
 float clouds=fbm(q);
 float w=exp(-band*5.);
 float dust=fbm(q*5.+clouds*4.);
 float mist=pow(dust,2.)*(.10+1.15*w)*(.2+clouds);
 vec3 c=vec3(.005,.009,.017)+mix(vec3(.095,.18,.28),vec3(.38,.34,.29),clouds*clouds)*mist;
 c+=vec3(.6,.78,1.)*stars(p*245.,.973)*.7+vec3(1.,.95,.82)*stars(p*106.,.985)*1.38;
 c+=vec3(.61,.76,1.)*stars(p*538.,.91)*(.15+w*.55);
 float r=distance(d,sun);
 c+=vec3(1.,.68,.35)*(.018/(.034+r)*exp(-r*3.)+.01/(.0001+r*r)*.13);
 c+=vec3(2.1,1.74,1.55)*(1.-smoothstep(.013,.014,r));
 gl_FragColor=vec4(finishColor(c),1.);
}
