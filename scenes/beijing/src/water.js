import * as T from 'three'
import {local,segments,bar} from './shapes.js'

// Banks under the road surface. Open the ground at the water mask in finish.js.
export function embankments(links,width){
 const half=width*.5
 segments(links,(a,b,len,ang)=>{
  for(let side of [-1,1]){
   const offset=(p,d)=>local(...p,ang,0,d*side)
   bar(offset(a,half+.53),offset(b,half+.53),-3.54,3.66,1.63,0x76756b,1.1)
   bar(offset(a,half+.53),offset(b,half+.53),.12,.26,1.87,0xa69b82,.45)
   bar(offset(a,half+.11),offset(b,half+.11),-3.68,1.35,1.27,0x586253,.65)
  }
 })
}
export function canals(scene){
 const sunlitWater=new T.ShaderMaterial({
  uniforms:{clock:{value:0}},
  vertexShader:`varying vec3 wp;
   void main(){
    wp=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
  fragmentShader:`
   uniform float clock;
   varying vec3 wp;
   float hash(vec2 u){
    vec3 p=fract(u.xyx*vec3(.1031,.1167,.1271));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float n(vec2 q){
    vec2 k=floor(q),a=fract(q);
    a=a*a*(3.-2.*a);
    return mix(mix(hash(k),hash(k+vec2(1,0)),a.x),mix(hash(k+vec2(0,1)),hash(k+1.),a.x),a.y);
   }
   void main(){
    vec3 view=normalize(cameraPosition-wp);
    vec2 p=wp.xz;
    float d=distance(wp,cameraPosition);
    float ripple=n(p*vec2(.82,3.2)+vec2(clock*.4,clock*.83))-.5;
    float swell=n(p*vec2(.22,.7)-clock*.17)-.5;
    vec3 normal=normalize(vec3(swell*.125,1.,(.25*ripple+.11*swell)/(1.+d*.003)));
    vec3 r=reflect(-view,normal);
    float f=.075+.71*pow(1.-max(0.,dot(normal,view)),3.);
    vec3 col=vec3(.048,.152,.158)*(.97+swell*.28+ripple*.21);
    vec3 sky=mix(vec3(.81,.77,.65),vec3(.30,.54,.72),smoothstep(0.,.65,r.y));
    col=mix(col,sky,f);
    col+=vec3(.96,.83,.59)*pow(max(dot(r,normalize(vec3(.95,.87,.46))),0.),184.);
    col=mix(col,vec3(.83,.80,.69),smoothstep(1000.,9100.,d)*.26);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`})
 const plane=new T.Mesh(new T.PlaneGeometry(11000,11000),sunlitWater)
 plane.rotation.x=-Math.PI/2
 plane.position.set(0,-3.12,-1200)
 scene.add(plane)
 return t=>{sunlitWater.uniforms.clock.value=t}
}
