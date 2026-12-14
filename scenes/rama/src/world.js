import {cities,point,distance2D} from './atlas.js'
import {buildHalls} from './architecture.js'
import * as T from 'three'
import noise from './noise.glsl'
import surface from './surface.glsl'
import clouds from './clouds.glsl'
import sky from './sky.glsl'
const PI=Math.PI, tau=2*PI, V=T.Vector3
const vertex=`
 varying vec3 P,N,local,coat;
 void main(){
  vec4 p=vec4(position,1.);
  vec3 n=normal;
  coat=vec3(1.);
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    n=mat3(instanceMatrix)*n;
    coat=instanceColor;
  #endif
  local=p.xyz;
  P=(modelMatrix*p).xyz;
  N=mat3(modelMatrix)*n;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`
export function world(scene){
 const barriers=[]
 const U={
  climate:{value:new T.Vector4(0,0,0,0)},density:{value:1},
  sun:{value:new V()}, resolution:{value:new T.Vector2()}, clockTime:{value:0},dawn:{value:0},
  flash:{value:0},flarePos:{value:new V()}
 }
 const source='uniform vec2 resolution;\n'+noise
 const materials=Array.from({length:7},(_,kind)=>new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:source+surface,uniforms:{...U,kind:{value:kind}},side:T.DoubleSide
 }))
 const space=new T.Mesh(new T.SphereGeometry(160,40,26),new T.ShaderMaterial({
  vertexShader:'varying vec3 ray; void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
  fragmentShader:source+sky,uniforms:U,side:T.BackSide,depthWrite:false
 }))
 space.frustumCulled=false;space.renderOrder=-50;scene.add(space)
 let seed=742913
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const spin=new T.Group(),outside=new T.Group(),lock=new T.Group(),inside=new T.Group()
 scene.add(spin);spin.add(outside,lock,inside)
 function mesh(group,geometry,kind){
   const m=new T.Mesh(geometry,materials[kind]);group.add(m);return m
 }
 // Revolve a radius/depth profile around Rama's axis.
 function lathe(group,kind,profile,n=224){
   const g=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),n)
   g.rotateX(PI/2)
   return mesh(group,g,kind)
 }
 function rim(g,k,r,z,w,h,n=224){
  return lathe(g,k,[[r-w,z],[r-w*.65,z+h],[r+w*.65,z+h],[r+w,z]],n)
 }
 const cube=new T.BoxGeometry()
 function batch(g,k=5){
  const matrices=[],colors=[],tmp=new T.Object3D()
  // Width is tangential. Positive radius at angle zero points down.
  function box(a,x,r,z,w,h,d,color,slope=0){
   tmp.position.set(x*Math.cos(a)+r*Math.sin(a),x*Math.sin(a)-r*Math.cos(a),z)
   tmp.rotation.set(slope,0,a,'ZXY');tmp.scale.set(w,h,d);tmp.updateMatrix()
   matrices.push(tmp.matrix.clone());colors.push(color)
  }
  function done(){
   const m=new T.InstancedMesh(cube,materials[k],matrices.length)
   matrices.forEach((x,i)=>{m.setMatrixAt(i,x);m.setColorAt(i,new T.Color(...colors[i]))})
   g.add(m);return m
  }
  return {box,done}
 }
 const ice=[1.3,2.3,3.1],amber=[2.6,1.23,.34],steel=[.29,.34,.36],dark=[.082,.108,.132],pearl=[.57,.56,.5]
 lathe(outside,0,[[.105,0],[.32,0],[.4,-.032],[1.1,-.032],[1.23,-.14],[3.6,-.14],[3.74,-.23],[8.9,-.23],[9.04,-.34],[9.73,-.34],[9.97,-.59],[10,-.78],[10,-49.5],[9.7,-50],[0,-50]])
 for(let [r,z] of [[.14,0],[.26,0],[.86,-.033],[1.05,-.033],[1.4,-.14],[2.9,-.14],[3.43,-.14],[6.5,-.23],[8.8,-.23],[9.43,-.34],[9.64,-.34]]){
   rim(outside,0,r,z,.017+r*.006,.023+r*.005)
 }
 const hull=batch(outside,2)
 for(let i=0;i<3700;i++){
   const a=Math.floor(rnd()*480)*tau/480,r=([.42,1.28,3.78,8.01,9.05][i%5])+rnd()*[.39,2.1,3.7,.69,.22][i%5]
   const z=r<1.1?-.034:r<3.6?-.14:r<9?-.23:-.34
   hull.box(a,0,r,z,.009+r*.009,.02+rnd()*.067,.01+rnd()*.062,rnd()<.017?ice:rnd()<.62?dark:steel)
 }
 for(let j=0;j<3;j++){
  let a=tau*j/3
  for(let s of [-1,1]){
   hull.box(a,.076*s,6.35,-.198,.082,4.77,.128,steel)
   hull.box(a,.028*s,2.36,-.11,.032,2.16,.09,dark)
   for(let i=0;i<21;i++){
    hull.box(a,.16*s,4.135+.21*i,-.16,.06,.127,.06,dark)
   }
  }
 }
 for(let z of [-.86,-1.23,-2.7,-11,-11.4,-24.7,-25.3,-39,-48,-49.1]){
  lathe(outside,0,[[10,z+.11],[10.058,z+.05],[10.058,z-.05],[10,z-.11]])
  for(let i=0;i<180;i++)hull.box(i*tau/180,0,10.04,z,.14,.084,.11,rnd()<.04?ice:dark)
 }
 hull.done()
 lathe(lock,1,[[.105,.008],[.104,-.06],[.104,-1.44],[.121,-1.52]],96)
 const ribs=batch(lock,2)
 for(let j=0;j<25;j++){
   const z=.005-j*.062
   rim(lock,1,.10,z,.008,.012,96)
   for(let i=0;i<24;i++){
     const a=tau*i/24
     ribs.box(a,0,.097,z,.022,.009,.009,dark)
     ribs.box(a,0,.092,z+.002,.014,.0014,.003,i%8===0?amber:i%4===0?ice:steel)
     if(i%4===0)ribs.box(a,0,.099,z-.027,.009,.014,.04,dark)
   }
 }
 ribs.done()
 const doors=[0,-.735,-1.476].map(z=>{
  const parts=[]
  for(let i=0;i<3;i++){
    const a=tau*i/3
    const m=mesh(lock,new T.CircleGeometry(.113,48,a-PI/3,2*PI/3+.0001),1)
    m.position.z=z;parts.push([m,a])
  }
  return {z,parts}
 })
 // Habitable cylinder, scalloped caps and southern escarpment
 lathe(inside,3,[[8,-3],[8,-20]],1024)
 lathe(inside,3,[[8.05,-30],[7.5,-30],[7.5,-47]],1024)
 // Subdivide the water in both dimensions for actual moving wave crests.
 const sea=new T.CylinderGeometry(8,8,10,1024,256,true)
 sea.rotateX(-PI/2);sea.translate(0,0,-25)
 const ocean=mesh(inside,sea,3)
 ocean.material=materials[3].clone()
 ocean.material.uniforms={...U,kind:{value:3}}
 ocean.material.vertexShader='uniform float clockTime; uniform vec4 climate;\n'+vertex.replace('local=p.xyz;',`
   float u=atan(p.x,-p.y)*8.,z=-p.z;
   float wave=(.0016*sin(16.*u+14.*z+clockTime*2.2)+.0011*sin(12.*u-19.*z+clockTime*2.7)+.0008*sin(29.*u+15.*z-clockTime*4.));
   p.xy*=1.-wave*(1.+3.*climate.x)*(1.-climate.y)*smoothstep(0.,.18,min(z-20.,30.-z))*.125;
   local=p.xyz;`)
 lathe(inside,3,[[8,-20],[8.03,-20.001]],768)
 lathe(inside,4,[[.106,-1.50],[.58,-1.56],[.74,-1.79],[2,-2.22],[4.38,-2.65],[6.6,-2.88],[8,-3]])
 lathe(inside,4,[[7.5,-47],[4,-48],[.001,-49]])
 for(let r of [.38,.59,.72])rim(inside,4,r,-1.54,.035,-.15)
 const cloudMat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:source+clouds,uniforms:U,
    transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
 for(let r of [6.55,6.29,6.06]){
    const layer=lathe(inside,4,[[r,-3],[r,-47]])
    layer.material=cloudMat
    layer.renderOrder=Math.round(100-r*10)
 }
 // Three stairways with landings and paired illuminated guide rails
 const stairs=batch(inside,6)
 for(let j=0;j<3;j++){
   const a=j*tau/3
   const depth=r=>-2.34-(r-.33)*.84
   for(let i=0;i<60;i++){
    const r=.38+i*.128,z=depth(r)
    stairs.box(a,0,r,z,.254,.17,.073,dark,.699)
    for(let side of [-1,1]){
     stairs.box(a,.116*side,r,z-.042,.036,.17,.056,steel,.699)
     stairs.box(a,.105*side,r,z-.074,.005,.17,.005,ice,.699)
     stairs.box(a,.081*side,r,z-.117,.006,.17,.007,steel,.699)
     stairs.box(a,.081*side,r-.014,z-.081,.004,.005,.043,pearl,.699)
     stairs.box(a,.081*side,r,z-.123,.002,.166,.003,amber,.699)
     stairs.box(a,.14*side,r,z-.034,.018,.046,.095,pearl,.699)
    }
    if(i%6===0){
     stairs.box(a,0,r,z+.42,.136,.105,.84,steel)
     stairs.box(a,0,r,z+.004,.39,.14,.049,dark,.699)
     stairs.box(a,0,r,z-.036,.378,.012,.006,amber,.699)
    }
    for(let l=0;l<16;l++){
      stairs.box(a,0,r+(l-7.5)*.008,z-.049-(l-7.5)*.00672,.165,.008,.014,l%2?steel:[.36,.42,.45])
    }
   }
   stairs.box(a,0,.206,-2.225,.226,.281,.076,dark,.699)
   // Service bracing, recessed conduits and guidance lamps on the hub-facing sides
   for(let k=0;k<14;k++){
     const y=.091+k*.017
     stairs.box(a,0,y,-2.025-(y-.091)*.84,.213,.019,.026,k%4?steel:dark,.699)
     if(k%4===0)stairs.box(a,0,y,-2.009-(y-.091)*.84,.111,.002,.004,ice,.699)
   }
   for(let side of [-1,1]){
     for(let k=0;k<6;k++){
       stairs.box(a,side*(.039+k*.014),.215,-2.108,.008,.316,.019,k===1?amber:k%2?steel:dark,.699)
     }
     for(let k=0;k<14;k++){
       stairs.box(a,side*.105,.114,-2.089-k*.007,.027,.032,.004,k%5?dark:steel)
     }
   }
   for(let s of [-1,1]){
     stairs.box(a,.046*s,.072,-2.17,.003,.008,.112,amber)
     stairs.box(a,.06*s,.071,-2.17,.005,.012,.11,steel)
     for(let i=0;i<8;i++){
       stairs.box(a,.029*s,.074,-2.126-i*.013,.021,.011,.004,i%3?dark:steel)
     }
   }
   stairs.box(a,0,.41,-1.91,.25,.22,.72,dark)
   for(let s of [-1,1]){
    stairs.box(a,s*.107,.238,-2.24,.023,.30,.171,steel,.699)
    stairs.box(a,s*.105,.238,-2.331,.006,.31,.005,amber,.699)
   }
 }
 stairs.done()
 const towns=batch(inside)
 for(let i=0;i<3;i++){
   let a=tau*i/3
   for(let r of [7.991,7.493]){
     for(let side of [-1,1]){
       let b=a+PI/3+.032*side
       towns.box(b,0,r,r>7.6?-11.55:-38.56,.05,.076,r>7.6?16.6:16.49,pearl)
       for(let j=0;j<38;j++)towns.box(b,0,r-.07,-(r>7.6?3.5:30.5)-j*.423,.11,.16,.09,steel)
     }
   }
   if(!i){const spike=mesh(inside,new T.ConeGeometry(.62,6,32),4)
   spike.rotation.x=PI/2;spike.position.z=-45.75}
   for(let j=0;j<2;j++){
     const s=mesh(inside,new T.ConeGeometry(.35,3,32),4)
     s.rotation.x=PI/2;s.position.set(1.42*Math.cos(a+j*PI/3),1.42*Math.sin(a+j*PI/3),-46.85)
   }
 }
 // Local streets on the cylinder surface (seven major settlements and satellites)
 const sites=cities.map(([,a,z])=>[a,z])
 for(let j=0;j<36;j++){
   const a=rnd()*tau,z=j%2?6+rnd()*13:32+rnd()*12
   if(!sites.some(([b,t])=>distance2D(a,z,b,t)<2.8)&&distance2D(a,z,.36,35)>1.3)sites.push([a,z])
 }
 sites.forEach(([a,z],i)=>{
   const h=i===6?2.25:i<7?1.82:.59,r=i===6?7.942:z>30?7.5:8,size=i<7?8:4
   for(let x=-size;x<=size;x++)for(let y=-size;y<=size;y++){
    let core=1-Math.hypot(x,y)/size+.135*Math.sin(x*2.1+y*1.2)
    if(core<0||rnd()<.11)continue
    let b=a+.024*x,t=-z+y*.195,ht=.025+core*(.13+rnd()**3*.91)*h,w=.074+rnd()*.094
    if(Math.cos(3*b)<-.981||(i<7&&x===0&&y>=0))continue
    if(i<7)ht*= [1,.72,1.03,1.23,.64,.86,1.27][i]
    if(i===4)ht=.14+.19*(1-core)
    barriers.push({a:b,x:0,r:r-ht*.54,z:-t,w:w/2,h:ht*.54,d:.076})
    towns.box(b,0,r-.001,t,w+.009,.004,.154,steel)
    if(i<7){
      const tint=cities[i][5].map(n=>n*1.95)
      for(let s of [-1,1]){
       towns.box(b,s*(w*.5-.008),r-ht*.51,t+.076,.003,ht*.94,.003,steel)
       towns.box(b,s*(w*.5-.011),r-ht*.51,t+.076,.00065,ht*.86,.001,tint)
      }
      if(i===1||i===3||i===6)towns.box(b,0,r-ht*1.03,t,w*.35,ht*.23,.062,steel)
      if(i===2||i===5||i===4){
       for(let j=1;j<5;j++)towns.box(b,0,r-ht*j*.192,t,w+.004,.004,.154,j===3?tint:steel)
      }
    }
    towns.box(b,0,r-ht*.5,t,w,ht,.151,rnd()<.32?dark:rnd()<.6?steel:pearl)
    if(ht>.18){
      towns.box(b,0,r-ht*.92,t,w*.64,ht*.32,.095,dark)
      towns.box(b,0,r-ht*.8,t,w+.004,.009,.154,rnd()<.3?ice:pearl)
    }
   }
 })
 towns.done()
 const exhibits=buildHalls(inside,batch,barriers)
 inside.add(new T.HemisphereLight(0xdaedff,0x68768b,1.5))
 const lamp=new T.DirectionalLight(0xffedd2,2.1);lamp.position.set(-3,7,5);inside.add(lamp)
 return {U,inside,outside,lock,spin,doors,space,barriers,exhibits,lamp}
}
