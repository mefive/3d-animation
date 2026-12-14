import * as T from 'three'
import {cities,point,tau} from './atlas.js'
// Coordinates of habitable spaces are measured from the centre of each city.
export function buildHalls(inside,batch,barriers){
 const structure=batch(inside,6),models=[]
 const base=[.095,.137,.17],silver=[.34,.42,.46],white=[.59,.64,.62],gold=[2.12,1.08,.36]
 const box=structure.box
 // Curved, raised island surface. The coast shares its boundary with the navigation model.
 const pts=[],idx=[]
 for(let j=0;j<=112;j++){
   const a=j*tau/112
   for(const [size,r] of [[0,7.942],[1.72,7.942],[1.72,8.03]]){
     pts.push(...point(.12+Math.cos(a)*size/8,r,25+Math.sin(a)*size).toArray())
   }
   if(j){let k=j*3;idx.push(k-3,k-2,k+1,k-2,k-1,k+1,k+1,k-1,k+2)}
 }
 const islandGeo=new T.BufferGeometry()
 islandGeo.setAttribute('position',new T.Float32BufferAttribute(pts,3));islandGeo.setIndex(idx)
 islandGeo.computeVertexNormals()
 inside.add(new T.Mesh(islandGeo,new T.MeshStandardMaterial({color:0x354451,side:T.DoubleSide})))
 // Staggered breakwater and a low landing platform on the northern approach.
 const quay=.12
 for(let k=-30;k<=30;k++){
   const x=k*.023
   const a=quay+x/8,front=-25+Math.sqrt(1.72**2-x*x)
   box(a,0,7.975,front+.006,.022,.068,.017,k%3?base:silver)
   box(a,0,7.951,front+.016,.021,.0007,.001,k%3?gold:white)
   box(a,0,7.989,front+.017,.018,.001,.001,[.42,1.22,1.6])
   if(k%3===0)box(a,0,7.969,front+.014,.006,.065,.013,base)
 }
 for(let k=0;k<16;k++){
   let height=7.944+k*.00315,depth=-23.259+k*.004
   box(quay,0,height,depth,.084,.006,.007,silver)
   for(let s of [-1,1]){
     box(quay,s*.041,height-.003,depth,.003,.005,.007,base)
     box(quay,s*.041,height-.006,depth,.001,.001,.006,gold)
   }
 }
 for(let s of [-1,1]){
   box(quay,s*.051,7.978,-23.198,.009,.051,.016,base)
   box(quay,s*.051,7.966,-23.189,.0012,.025,.001,[.47,1.46,1.89])
   box(quay,s*.051,7.952,-23.198,.01,.002,.017,gold)
 }
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,1),bar=new T.CylinderGeometry(.7,1,1,12)
 cities.forEach(([name,a,z,_,__,tint],i)=>{
   const rad=i===6?7.942:8,led=tint.map(n=>n*2.3)
   const wall=(x,h,d,w,H,D,c,solid=false)=>{
     box(a,x,rad-h,-z+d,w,H,D,c)
     if(solid)barriers.push({a,x,r:rad-h,z:z-d,w:w/2,h:H/2,d:D/2})
   }
   // Walkable ceremonial hall, open to the avenue on the north side.
   for(let s of [-1,1]){
     wall(s*.047,.025,0,.004,.062,.102,base,true)
     wall(s*.031,.024,.049,.032,.056,.004,silver,true)
     wall(s*.015,.024,.052,.001,.047,.001,led)
     for(let k=0;k<9;k++){
       let d=k*.011-.044
       wall(.044*s,.025,d,.005,.055,.0033,k%3===0?white:silver,true)
       wall(.041*s,.022,d,.00065,.039,.0008,led)
       wall(s*.042,.006,d,.007,.01,.009,base)
       wall(s*.043,.003,d,.008,.00075,.0097,gold)
     }
     for(let j=0;j<6;j++){
       const x=(.015+j*.0051)*s
       wall(x,.026,.051,.002,.051,.002,j%2?silver:base)
       wall(x,.026,.052,.0005,.047,.0006,j%3?white:led)
     }
     for(let j=0;j<13;j++){
       const d=.063+j*.037
       wall(s*.033,.006,d,.002,.013,.002,base,true)
       wall(s*.033,.012,d,.0023,.002,.0023,led)
     }
     wall(s*.014,.00019,.065,.00025,.00012,.21,led)
     wall(s*.014,.00033,.065,.0017,.0001,.209,base)
     wall(s*.015,.00042,.065,.0004,.00009,.21,led)
   }
   wall(0,.026,-.05,.096,.058,.004,base,true)
   wall(0,.054,0,.103,.006,.11,silver,true)
   wall(0,.049,.05,.039,.007,.006,base,true)
   wall(0,.046,.053,.034,.0008,.0004,led)
   // Low-relief floor plates follow the curve; recessed strips mark the path.
   for(let k=-12;k<=12;k++){
     let x=k*.0039,y=.00013+x*x/(2*rad)
     wall(x,y,.045,.00386,.00022,.188,k%4?[.128,.167,.198]:[.17,.20,.22])
   }
   for(let k=0;k<21;k++){
     let d=(k-10)*.005
     wall(0,.05,d,.092,.002,.0028,k%5?base:silver)
     wall(0,.0488,d,.061,.0003,.00032,k%3?led:gold)
     wall(0,.025+k*.002,-.047,.079,.00027,.00036,k%3?base:led)
   }
   for(let j=0;j<3;j++){
     const angle=j*tau/3+Math.PI,rx=Math.sin(angle)*.01,rz=Math.cos(angle)*.01
     wall(rx,.003,rz,.002,.006,.002,silver,true)
     wall(rx,.0061,rz,.002,.0003,.002,led)
   }
   wall(0,.00082,0,.015,.0012,.015,base,true)
   wall(0,.0015,0,.014,.00017,.014,led)
   wall(0,.0018,0,.0136,.00046,.0136,base)
   const root=new T.Group()
   root.position.copy(point(a,rad-.008,z));root.rotation.z=a;inside.add(root)
   const art=new T.Group();root.add(art)
   const mat=new T.MeshBasicMaterial({color:new T.Color(...tint),transparent:true,opacity:.64,blending:T.AdditiveBlending,depthWrite:false})
   const wire=mat.clone();wire.wireframe=true;wire.opacity=.84
   const part=(g,x,y,z,s,material=mat,parent=art)=>{
     const m=new T.Mesh(g,material);m.position.set(x,y,z);m.scale.set(...s);parent.add(m);return m
   }
   const rings=[]
   // Each district has a distinct structural motif and an animated exhibit.
   const fins=[]
   const frame=new T.Group()
   frame.position.copy(point(a,rad,z));frame.rotation.z=a;inside.add(frame)
   const lacquer=new T.MeshStandardMaterial({color:0x687789,roughness:.38,metalness:.32})
   const inlay=new T.MeshBasicMaterial({color:new T.Color(...tint)})
   function arch(depth,radius,segments,thickness,rotation){
     const beam=part(new T.TorusGeometry(radius,thickness,8,segments),0,.010,depth,[1,1,1],lacquer,frame)
     const light=part(new T.TorusGeometry(radius-thickness,.00023,6,segments),0,.010,depth,[1,1,1],inlay,frame)
     beam.rotation.z=light.rotation.z=rotation
   }
   if(i===1||i===4||i===6){
     for(let k=0;k<6;k++)arch(.067-.014*k,.0205+k*.0015,[0,3,0,0,64,0,6][i],.00142,i===1?Math.PI/2:i===6?Math.PI/6:0)
   }
   if(i===3||i===5)for(let k=0;k<6;k++){
     const x=k%2?1:-1,d=.058-.026*Math.floor(k/2)
     part(bar,x*.021,.018,d,[.003,.042,.003],lacquer,frame)
     for(let n=0;n<4;n++){
       part(bar,x*.021,.006+n*.008,d,[.0035,.00064,.0035],inlay,frame)
     }
     if(i===3){
       const arm=new T.Group();arm.position.set(x*.021,.018,d);frame.add(arm);fins.push(arm)
       part(cube,-x*.005,0,0,[.011,.0016,.0018],lacquer,arm)
       part(bar,-x*.01,-.004,0,[.00078,.008,.00078],inlay,arm)
       part(ball,-x*.01,-.008,0,[.0013,.0013,.0013],lacquer,arm)
     }else{
       arch(d,.019,12,.00057,Math.PI/12)
     }
   }
   if(i===2){
     for(let k=0;k<5;k++){
       const w=.014+.004*k
       wall(0,w*1.39,.058+k*.004,w*2,.003,.002,base)
       wall(0,w*1.39-.0016,.059+k*.004,w*2,.00025,.00029,led)
       for(let side of [-1,1])wall(side*w,w*.695,.058+k*.004,.002,w*1.39,.002,silver,true)
     }
   }
   if(i===0){
     for(let k=0;k<6;k++)for(let side of [-1,1]){
       const rack=part(cube,side*.031,.011,-.036+.012*k,[.007,.024,.007],lacquer,frame)
       rack.rotation.y=.45
       for(let l=0;l<6;l++)wall(side*.026,.0033*l+.001,-.036+.012*k,.001,.0002,.004,led)
     }
   }

   for(let k=0;k<5;k++){
     const m=part(new T.TorusGeometry(.0056+k*.00039,.000044,6,90,tau*.83),0,-.0059+k*.00022,0,[1,1,1])
     m.rotation.x=Math.PI*.5;rings.push(m)
   }
   const center=part(i===2?cube:ball,0,.0003,0,[.0026,.0026,.0026],wire)
   if(i===0){
     center.scale.set(.0025,.003,.0025)
     for(let k=0;k<3;k++){
       let parent=new T.Group();parent.rotation.y=k*tau/3;art.add(parent)
       part(bar,.002,-.0026,0,[.00068,.004,.00068],wire,parent).rotation.z=.48
       part(ball,.0015,.0018,0,[.00052,.00056,.00055],mat,parent)
       part(cube,.0024,.00054,0,[.003,.0005,.0005],mat,parent).rotation.z=-.46
     }
   }else if(i===4||i===1){
     for(let k=0;k<3;k++)rings.push(part(new T.TorusGeometry(.0035+k*.0007,.0001,8,i===1?3:72),0,0,0,[1,1,1]))
   }else{
     for(let k=0;k<(i===3?6:3);k++){
       const a=tau*k/(i===3?6:3)
       part(i===5?bar:cube,.0038*Math.cos(a),0,.0038*Math.sin(a),[.001,.006+.002*Math.sin(a),.001],wire).rotation.y=a
     }
   }
   
   models.push({root,art,rings,center,mat,wire,i,frame,fins,inlay})
 })
 structure.done()
 return (time,active,viewer,selected)=>{
   for(let {root,art,rings,center,mat,wire,i,frame,fins,inlay} of models){
     const near=root.position.distanceTo(viewer)<.32
     frame.visible=near
     inlay.color.setRGB(...cities[i][5]).multiplyScalar(.08+active*1.22)
     fins.forEach((arm,k)=>arm.rotation.z=.42*Math.sin(time*1.3+k)*active)
     root.visible=near&&active>.02
     if(!root.visible)continue
     const focus=selected===i
     art.rotation.y=time*.52
     art.position.y=Math.sin(time*1.6)*.00055
     art.scale.setScalar(focus?1.22:1)
     mat.opacity=active*(focus?.72:.39);wire.opacity=active*.43
     rings.forEach((m,j)=>{m.rotation.z=time*(.22+j*.08)*(j%2?-1:1);if(j>=5)m.rotation.y=j*2+time*.46})
     if(i>0)center.rotation.set(.5*time,.26*time,time*.2)
   }
 }
}
