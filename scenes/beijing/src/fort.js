import {gates,gaps,inner,outer,point,line,X,Z} from './atlas.js'
import {PI,box,mesh,bar,hall,ink,local,segments,angle,dist} from './shapes.js'
const {wall,white,grey,stone}=ink
const dir={南:0,北:PI,西:-PI/2,东:PI/2}
export function cutGate(x,z,a,w,d,h,r,col,doors=1){
 function block(u,v,y,bw,bd,bh,cl){
  let [xx,zz]=local(x,z,a,u,v);box(xx,y,zz,bw,bh,bd,cl,a)
 }
 let left=-w/2,step=1.52*r
 for(let i=0;i<doors;i++){
  let center=(i-(doors-1)/2)*step,edge=center-r/2,span=edge-left
  block(left+span/2,0,0,span,d,h,col)
  block(left+span/2,0,0,span,d+1,.78,stone)
  let [xx,zz]=local(x,z,a,center,0),spring=Math.min(4,h*.4)
  mesh('arch',xx,spring,zz,r,r,d,col,a)
  block(center,0,spring+.675*r,r,d,h-spring-.675*r,col)
  block(center,d/2+.1,spring+r*.54,r*.54,.23,.9,white)
  left=edge+r
 }
 block((left+w/2)/2,0,0,w/2-left,d,h,col)
 block((left+w/2)/2,0,0,w/2-left,d+1,.78,stone)
 block(0,0,h-.38,w+1,d+1,.4,0xbbb29d)
 for(let sign of [-1,1])block(0,sign*(d/2-.3),h,w,.68,.84,col)
}
function archer(x,z,a,b,w,d,h,front){
 let p=(u,v)=>local(x,z,a,u,v)
 const wall2=0x686765
 const fh=front?h*.74:h*.68
 box(x,b,z,w,fh,d,wall2,a)
 const count=front?13:9
 for(let k=0;k<4;k++){
  let y=b+fh*(.11+.236*k)
  for(let i=0;i<count;i++){
   const [cx,cz]=p((i-(count-1)*.5)*(w*.91/count),d*.5)
   box(cx,y,cz,w/count*.38,fh*.108,.3,0x231d18,a)
   if(front){const [tx,tz]=p((i-(count-1)*.5)*(w*.91/count),d*.5+.32);box(tx,y+fh*.11,tz,w/count*.60,.2,1,0xaaa698,a,'detail')}
  }
  for(let sign of [-1,1])for(let i=0;i<4;i++){
   const [xx,zz]=p(sign*w*.5,d*(i/4-.375))
   box(xx,y,zz,.35,fh*.105,d*.10,0x211e1b,a)
  }
 }
 if(front){
  // 正阳门箭楼改建后的白色窗楣和挑台
  for(let i=0;i<13;i++)for(let k=0;k<4;k++){
   let [x1,z1]=p((i-6)*w*.91/13,d*.5+.51)
   let y=b+fh*(.11+.236*k)
   box(x1,y+fh*.115,z1,1.88,.15,.92,stone,a,'detail')
   box(x1,y-.09,z1,1.61,.16,.48,stone,a,'detail')
  }
 }
 for(let i=0;i<2;i++){
  mesh('roof',x,b+fh*(.755+.245*i),z,w+5-i*1.4,i?h-fh:h*.21,d+5-i*1.4,grey,a)
 }
 for(let side of [-1,1]){
  let [xx,zz]=p(side*w*.5,-d*.39)
  box(xx,b,zz,2.4,fh*.45,3.2,wall2,a)
 }
}
function tower(g,i){
 let [name,u,v,side,main,arrow,enclosure]=g
 let [x,z]=point([u,v]),a=dir[side],f=i===0,small=i>=14||i===10||i===11
 let w=[47,36,38,39.9,38,36,38,38,38,27,16,16,24.2,22,14.9,14.9][i]
 let h=[13.4,12,12,11.7,12.6,12,12,12,12,8,6,6,7.15,6,5.8,5.5][i],d=i===3?26.4:i===4?25.9:small?15:i===12?16.2:f?29:w*.65
 const p=(dx,dz)=>local(x,z,a,dx,dz)
 const tunnel=f?7:i===3?5.65:small?3.65:i>=9?4:5.4
 cutGate(x,z,a,w,d,h,tunnel,wall)
 // 主城台向墙体接合，保留正阳门两侧道路
 if(i!==0&&w<24){
  for(let s of [-1,1]){
   let [u,v]=p(s*w/2,0)
   box(u,0,v,6,h,Math.min(9,d),wall,a)
  }
 }
 if(main)hall(x,z,h,w*.97,d*.96,f?43.65-h:small?7:i>=9?15:22,grey,a,small?1:2)
 let far=f?Z(975)-Z(951):small?30:i>=9?53:79
 const [xx,zz]=p(0,far),aw=f?43:small?14:i>=9?23:32,ad=f?22:small?10:i>=9?12:17
 if(i===1||i===8||i===3)return
 if(enclosure){
  const radius=small?16:i>=9?27:43,dd=far-ad*.5
  for(let sign of [-1,1]){
   const outerPt=p(sign*radius,dd*.65),corner=p(sign*(radius-7),dd),edge=p(sign*aw*.43,dd)
   let start=p(sign*radius,0)
   const sideGate=(sign===1||[2,4,5,6,7].includes(i))
   if(sideGate){
    const offset=i<9?26:dd*.31;const [sx,sz]=p(sign*radius,offset)
    const width=small?7:i>=9?11:16
    cutGate(sx,sz,a+PI/2,width,small?4:8,h*.94,small?3:5.6,wall)
    bar(start,p(sign*radius,offset-width*.49),0,h*.94,small?4:8,wall)
    start=p(sign*radius,offset+width*.49)
   }
   segments([start,outerPt,corner,edge],(q,r)=>bar(q,r,0,h*.94,small?4:8,wall,2))
  }
 }
 if(arrow||enclosure){
  if(f)cutGate(xx,zz,a,aw+8,ad+7,12.5,7,wall)
  else box(xx,0,zz,aw+4,h,ad+3,wall,a)
  if(arrow)archer(xx,zz,a,f?12.5:h,aw,ad,f?22.87:small?6:i>=9?10:16,f)
  if(f){
   for(let s of [-1,1]){
    let [bx,bz]=p(0,far+s*(ad/2+3.6))
    box(bx,11,bz,aw+8,.85,1.7,stone,a)
    for(let j=-14;j<=14;j++){
     let [qx,qz]=p(j*1.7,far+s*(ad/2+3.6))
     box(qx,11.8,qz,.27,1.14,.27,white,a,'detail')
    }
    box(bx,12.82,bz,aw+8,.16,.4,stone,a)
   }
  }
 }
}
export const cuts=[...gates.map(([n,u,v],i)=>[X(u),Z(v),i===0?43:i>=9?5:11]),...[[185.8,975],[900,1430],[1032,950],[1113,962]].map(([u,v])=>[X(u),Z(v),7]),...gaps.map(([n,u,v])=>[X(u),Z(v),n==='和平门'?24:12])]
export function fortifications(){
 for(const path of [inner,outer]){
  const big=path===inner,h=big?12:6.3,depth=big?18:9
  segments(big?line(path):line(path).reverse(),(p,q,len,a)=>{
   const sub=(l,r)=>{
    if(r-l<1)return
    let [x,z]=local(...p,a,(l+r)/2,0)
    box(x,0,z,r-l+.4,h,depth,wall,a)
    box(x,0,z,r-l+.4,1.04,depth+1.15,0xaaa18b,a)
    box(x,h-.36,z,r-l+.25,.4,depth+.67,0xada18c,a)
    for(let side of [-1,1]){
     const [bx,bz]=local(x,z,a,0,side*(depth/2-.46))
     box(bx,h,bz,r-l,.92,.95,wall,a)
     // Both wall loops run clockwise. Exterior is at local -Z.
     if(side===-1)for(let j=1;j<r-l;j+=2.18){
      const [xx,zz]=local(bx,bz,a,j-(r-l)/2,0)
      box(xx,h+.91,zz,1.51,.84,.86,wall,a,'tooth')
     }
    }
    for(let j=55;j<r-l-38;j+=big?105:125){
     const [xx,zz]=local(x,z,a,j-(r-l)/2,-depth*.5-2)
     box(xx,0,zz,big?15:10,h+.92,big?8:5,wall,a)
    }
   }
   let start=0
   let slots=[]
   for(let [x,z,w] of cuts){
    let dx=x-p[0],dz=z-p[1],d=dx*Math.cos(a)-dz*Math.sin(a)
    if(Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<18&&d+w>0&&d-w<len)slots.push([d-w,d+w])
   }
   for(let [l,r] of slots.sort((u,v)=>u[0]-v[0])){sub(start,l);start=Math.max(start,r)}
   sub(start,len)
  })
 }
 gates.forEach(tower)
 for(let [n,u,v] of gaps.slice(0,3)){
  const a=n==='和平门'?0:PI/2
  cutGate(X(u),Z(v),a,n==='和平门'?48:25,18,12,n==='和平门'?7.8:8.8,wall,n==='和平门'?2:1)
 }
 for(let [u,v,a] of [[1035,934,PI/4],[1035,155,3*PI/4],[180,1448,-PI/4]]){
  let x=X(u),z=Z(v),big=u>900
  box(x,0,z,32,big?13:7,28,wall,a)
  archer(x,z,a,big?13:7,big?29:17,big?22:12,big?16:8,false)
 }
}
