varying vec3 P,local;
uniform vec4 climate;
uniform float density;
uniform float dawn,clockTime,flash;
uniform vec3 flarePos;
void main(){
 float z=-local.z, a=atan(local.x,-local.y)/6.2831853;
 vec2 q=vec2(a*50.26548,z)+vec2(.006,.001)*clockTime*(1.+4.*climate.x);
 float scale=(length(local.xy)-5.63);
 q+=vec2(.23,.31)*scale;
 float mass=fbm(q*.43);
 float shapes=fbm(q*vec2(1.44,2.1)+mass*3.82);
 float fine=fbm(q*vec2(4.6,8.3)-shapes*2.1);
 float opacity=smoothstep(.452,.679,.48*mass+.35*shapes+.17*fine-.076*abs(scale));
 // Integrate a short segment of the curved cloud layer along the eye ray.
 vec3 ray=normalize(P-cameraPosition);
 float path=.29/max(.33,abs(dot(ray.xy,normalize(local.xy))));
 float thickness=0.;
 if(opacity>.012){
   for(int k=0;k<7;k++){
     vec3 sampleP=local+ray*path*((float(k)+.5)/7.-.5);
     vec2 coord=q+vec2(dot(sampleP.xy-local.xy,normalize(vec2(-local.y,local.x))),local.z-sampleP.z);
     float h=length(sampleP.xy)-6.27;
     float turbulence=noise(coord*3.17+vec2(h*1.7,h*3.1))*.56+
          noise(coord*8.2-vec2(h*2.,h*4.7))*.31+noise(coord*17.+h*5.)*.13;
     float medium=smoothstep(.35,.77,turbulence+.82*opacity-1.78*h*h);
     thickness+=medium*path*.54;
   }
   opacity=mix(opacity,1.-exp(-thickness),.47*smoothstep(.012,.13,opacity));
 }
 float du=repeatDist(a*3.+.5)*16.755;
 float side=fbm((q+vec2(.2,-.096))*.43);
 float facing=sat(.33+6.*(mass-side)+.42*shapes);
 vec3 white=mix(vec3(.12,.205,.29),vec3(1.16,1.26,1.31),facing);
 white+=vec3(1.,.69,.3)*exp(-du*.61)*1.3;
 float dist=length(P-cameraPosition);
 white=mix(white,vec3(.30,.47,.59),smoothstep(8.,38.,dist)*.74);
 vec3 h=mix(vec3(.016,.027,.045),white,smoothstep(.13,.92,dawn));
 h+=.4*flash*vec3(1.,.68,.34)/(1.+.27*length(P-flarePos));
 opacity*=smoothstep(3.6,7.,z)*(1.-smoothstep(39.,45.,z))*(.65+.23*scale);
 h*=.85+.22*exp(-thickness*.5);
 h=mix(h,vec3(.046,.092,.145),climate.x*.94)+climate.z*vec3(.62,.78,.93);
 opacity=sat((opacity+climate.x*.31)*density)*smoothstep(.02,.35,dist);
 gl_FragColor=vec4(finishColor(h),opacity);
}
