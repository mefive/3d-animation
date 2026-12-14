import * as T from 'three'
export function post(renderer){
 const base=new T.WebGLRenderTarget(1,1),ping=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),pong=ping.clone()
 const screen=new T.Scene(),lens=new T.Camera(),plane=new T.Mesh(new T.PlaneGeometry(2,2))
 plane.frustumCulled=false;screen.add(plane)
 const params={
   frame:{value:null},halo:{value:ping.texture},stepUv:{value:new T.Vector2()},size:{value:new T.Vector2()},
   flare:{value:new T.Vector3()},sunspot:{value:new T.Vector3()},filtering:{value:0}
 }
 function material(frag){
   return new T.ShaderMaterial({uniforms:params,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position,1.);}',
    fragmentShader:'varying vec2 v; uniform sampler2D frame,halo;uniform vec2 stepUv,size;uniform vec3 flare,sunspot;uniform float filtering;\n'+frag})
 }
 const blur=material(`
   void main(){
    vec3 c=vec3(0.);
    for(int i=-5;i<=5;i++){
     float x=float(i);
     vec3 s=texture2D(frame,v+stepUv*x).rgb;
     c+=mix(s,s*s*s,filtering)*exp(-x*x/11.)*.173;
    }
    gl_FragColor=vec4(c,1.);
   }`)
 const final=material(`
 vec3 shine(vec3 p,float k,vec3 hue){
   vec2 d=(v-p.xy)*vec2(size.x/size.y,1.);
   float r=length(d)*k;
   float streak=exp(-abs(d.y)*k*600.)*exp(-r*10.);
   return p.z*hue*(.013/(.004+r)*exp(-r*8.)+.45*streak+1.52*exp(-r*r*5000.));
 }
 void main(){
   vec3 c=texture2D(frame,v).rgb;
   c+=texture2D(halo,v).rgb*.55;
   c+=shine(flare,1.3,vec3(1.,.77,.42));
   c+=shine(sunspot,.64,vec3(1.,.78,.55));
   gl_FragColor=vec4(c,1.);
 }`)
 function render(target,mat,src){
   plane.material=mat;params.frame.value=src.texture;renderer.setRenderTarget(target);renderer.render(screen,lens)
 }
 return {params,resize(w,h){
   base.setSize(w,h);params.size.value.set(w,h)
   for(let t of [ping,pong])t.setSize(Math.ceil(w/4),Math.ceil(h/4))
 },draw(scene,camera){
   renderer.setRenderTarget(base);renderer.render(scene,camera)
   params.filtering.value=1;params.stepUv.value.set(4/base.width,0)
   render(pong,blur,base)
   params.filtering.value=0;params.stepUv.value.set(0,4/base.height)
   render(ping,blur,pong);render(null,final,base)
 }}
}
