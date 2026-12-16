// Small-scale surface structure, filtered by screen footprint to avoid distant shimmer.
const grain=`
float hash21(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
 a+=dot(a,a.yzx+19.19);
 return fract((a.x+a.y)*a.z);
}
float valueNoise(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(hash21(i),hash21(i+vec2(1.,0)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);
}
`
export function finish(mat,ground=false){
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 vLoc;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  #ifdef USE_INSTANCING
   vLoc=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  #else
   vLoc=(modelMatrix*vec4(transformed,1.)).xyz;
  #endif
  #include <project_vertex>`)
  shader.fragmentShader='varying vec3 vLoc;\n'+grain+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(ground?`
   vec2 uvGround=vLoc.xz;
   float rough=.53*valueNoise(uvGround*.054)+.31*valueNoise(uvGround*.34)+.16*valueNoise(uvGround*2.4);
   if(diffuseColor.b>diffuseColor.r*1.7){
    float wave=valueNoise(uvGround*vec2(.31,1.35))*.6+valueNoise(uvGround*vec2(.08,.34))*.4;
    float reflection=pow(1.-clamp(normalize(cameraPosition-vLoc).y,0.,1.),3.);
    diffuseColor.rgb=mix(diffuseColor.rgb*mix(.76,1.23,wave),vec3(.45,.62,.70),reflection*(.28+.65*wave));
   }else{diffuseColor.rgb*=.83+rough*.29;}
  `:`
   vec3 dp=dFdx(vLoc),dq=dFdy(vLoc);
   float fp=max(length(dp),length(dq));
   vec3 nrm=abs(normalize(cross(dp,dq)));
   vec2 plane=vec2(nrm.x>nrm.z?vLoc.z:vLoc.x,vLoc.y);
   if(nrm.y>.8)plane=vLoc.xz;
   float close=1.-smoothstep(.04,.27,fp);
   if(fp<2.){
    float dirt=valueNoise(plane*.47)*.5+valueNoise(plane*2.9)*.26+hash21(floor(plane*25.))*.24;
    diffuseColor.rgb*=.89+.2*dirt;
    if(nrm.y<.12&&diffuseColor.g>.09&&diffuseColor.g<.24&&abs(diffuseColor.g-diffuseColor.b)<.056){
      vec2 uvBrick=plane/vec2(.50,.145);
      uvBrick.x+=.5*mod(floor(uvBrick.y),2.);
      vec2 edge=abs(fract(uvBrick)-.5);
      float mortar=max(smoothstep(.473,.50,edge.x),smoothstep(.433,.50,edge.y));
      diffuseColor.rgb*=mix(1.,.76+.27*hash21(floor(uvBrick))+.28*mortar,close);
    }
    if(nrm.y>.62&&nrm.y<.996&&vLoc.y>3.){
     float t=(nrm.z>nrm.x?vLoc.x:vLoc.z)*32.;
     diffuseColor.rgb*=mix(1.,.82+.16*sin(t),close);
    }
    if(nrm.y>.96&&vLoc.y<.8){
     diffuseColor.rgb*=mix(1.,.8+.38*hash21(floor(plane*47.)),close);
    }
   }
   diffuseColor.rgb*=mix(.53,1.,smoothstep(0.,2.2,vLoc.y)+0.)*(nrm.y>.95&&vLoc.y<1.?1.62:1.);
  `))
 }
 mat.customProgramCacheKey=()=>ground?'ground':'architecture'
 return mat
}
