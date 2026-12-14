// World units are metres. The front of the palace faces +Z.
const {sin,cos,abs,min,max,floor,PI,pow}=Math, tau=2*PI
const blend=(a,b,t)=>a+(b-a)*t
function noise(x,z) {
 const i=floor(x),j=floor(z)
 const hash=(u,v)=>{const k=sin(u*7.183+v*19.21)*43176;return k-floor(k)}
 const f=t=>t*t*(3-2*t)
 return blend(blend(hash(i,j),hash(i+1,j),f(x-i)),blend(hash(i,j+1),hash(i+1,j+1),f(x-i)),f(z-j))
}
export const river=z=>80*sin(z*.016)+48*sin(z*.007)+45
export function land(x,z){
 const r=Math.sqrt(x*x+z*z), d=min(abs(x-river(z))-21-7*sin(.04*z),abs(z+240+105*sin(.009*x))-15)
 const flat=min(1,max(0,max(abs(x+154)-85,abs(z-45)-83)/80))
 const n=noise(x/104,z/104)*.58+noise(x/46,z/46)*.25+noise(x/18,z/18)*.12+noise(x/8,z/8)*.05
 const ridge=max(0,min(1,(r-160)/330))*flat
 const peak=(n*n*335+20)*ridge+max(0,r-760)*.54
 return Math.min(610, min(1,max(0,d/90))*peak+min(1,max(-1,d/14))*(5+flat*n*10))
}
export function world(upload,small){
 let seed=36
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const bronze=[.48,.31,.15], stone=[.17,.22,.23],roof=[.105,.157,.184],gold=[.89,.62,.29],black=[.047,.067,.08], red=[.47,.118,.053], lamp=[1.46,.79,.31]
 const tint=(c,k)=>[c[0]*k,c[1]*k,c[2]*k]
 let data=new Float32Array(6*150000),len=0,mode=0
 function flush(next=mode){
   if(len)upload(data.subarray(0,len),mode)
   len=0;mode=next
 }
 function vertex(p,c,k=1){
   data[len++]=p[0];data[len++]=p[1];data[len++]=p[2]
   data[len++]=c[0]*k;data[len++]=c[1]*k;data[len++]=c[2]*k
 }
 function tri(a,b,c,col,k=1){
   vertex(a,col,k);vertex(b,col,k);vertex(c,col,k)
   if(len===data.length)flush()
 }
 function quad(a,b,c,d,col,k=1){tri(a,b,c,col,k);tri(a,c,d,col,k)}
 function rect(x,y,z,w,d){
   return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]]
 }
 function box(x,y,z,w,h,d,col,top=1){
   const a=rect(x,y,z,w,d),b=rect(x,y+h,z,w*top,d*top)
   quad(...b,col,1.22)
   for(let i=0;i<4;i++){
     let j=(i+1)%4
     quad(a[i],a[j],b[j],b[i],col,[.65,.77,.96,.52][i])
   }
   if(y>65)quad(...a,col,.35)
 }
 const lights=[]
 function light(x,y,z,size,k=1){lights.push([[x,y,z],[size,k,0]])}
 // Ridgelines and riverbeds
 const step=small?10:7, N=Math.ceil(1150/step)
 flush(9)
 let last
 for(let j=-N;j<=N;j++){
   const row=[]
   for(let i=-N;i<=N;i++){
     const x=(i+rand()*.5)*step,z=(j+rand()*.5)*step
     const dx=land(x+step,z)-land(x-step,z),dz=land(x,z+step)-land(x,z-step)
     const shade=max(.08,(step*.87+dx*.39-dz*.69)/Math.hypot(dx,dz,step*2))
     row.push([x,land(x,z),z,shade])
     if(j>-N&&i>-N){
       const k=i+N,a=last[k-1],b=last[k],c=row[k],d=row[k-1]
       function rock(a,b,c){
         const col=[.164,.224,.254],k=.93+rand()*.14
         vertex(a,col,k*a[3]);vertex(b,col,k*b[3]);vertex(c,col,k*c[3])
         if(len===data.length)flush()
       }
       rock(a,b,c);rock(a,d,c)
     }
   }
   last=row
 }
 flush(1)
 quad(...rect(0,0,0,2300,2300),stone)
 flush(0)
 // Carved stepped terraces and repeating bronze plaques
 function terrace(x,y,z,w,d,h){
   box(x,y,z,w,h,d,black)
   for(let s of [-1,1]){
     const count=Math.round(w/11)
     for(let i=0;i<count;i++){
       const u=x+(i+.5)*w/count-w/2
       box(u,y+.6,z+s*d/2,w/count-.75,h-1.2,.8,tint(stone,.74))
       box(u,y+1,z+s*(d/2+.42),w/count-2,h-2,.18,bronze)
       box(u,y+1.22,z+s*(d/2+.55),w/count-2.5,h-2.44,.2,black)
       box(u,y+h*.5-.68,z+s*(d/2+.73),1.36,1.36,.25,gold)
       light(u,y+.25,z+s*(d/2+.8),2,.37)
     }
     for(let i=-d/2;i<d/2;i+=9)box(x+s*w/2,y+.6,z+i+4,1,h-1.2,7.5,stone)
   }
   box(x,y+h-.6,z,w+1.5,.62,d+1.5,bronze)
   box(x,y,z,w+.3,.24,d+.3,gold)
 }
 // Hipped roofs with swept eaves, a raised ridge and copper trim
 function tiles(x,y,z,w,d,h,detail){
   function pt(side,i,t){
     const a=rect(x,y+h*(.58*t+.42*t*t),z,w-d*.84*t,d*(1-t))
     let b=a[side],c=a[(side+1)%4]
     return [blend(b[0],c[0],i),b[1]+h*(.23-.13*t)*pow(abs(2*i-1),5),blend(b[2],c[2],i)]
   }
   for(let s=0;s<4;s++){
     let n=detail?(s%2?18:44):5
     for(let j=0;j<n;j++){
       const a=j/n,b=(j+1)/n,p=pt(s,a,0),q=pt(s,b,0)
       let levels=detail?4:1
       for(let k=0;k<levels;k++)quad(pt(s,a,k/levels),pt(s,b,k/levels),pt(s,b,(k+1)/levels),pt(s,a,(k+1)/levels),roof,(j%2?.94:1.15)*[.85,1.25,1.45,.76][s])
       const down=([u,v,r])=>[u,v-h*.11,r]
       quad(p,q,down(q),down(p),bronze)
       tri(down(p),down(q),[x,y-.14*h,z],black)
       if(detail&&!(j%4))light(p[0],p[1]-.2,p[2],1.5,.56)
     }
   }
   box(x,y+h,z,w-d*.84,h*.115,.1*h,bronze)
   if(detail)for(let s of [-1,1])box(x+s*(w-d*.84)*.49,y+h,z,.17*h,h*.37,.14*h,bronze,.55)
 }
 function hall(x,y,z,w,d,h,detail=true){
   const n=detail?Math.max(4,Math.round(w/8)):3
   box(x,y,z,w,.11*h,d,stone)
   box(x,y+h*.11,z,w*.9,h*.86,d*.84,tint(lamp,.82))
   box(x,y+h*.13,z,w*.92,h*.24,d*.86,red)
   for(let s of [-1,1]){
     for(let i=0;i<=n;i++){
       const u=x+w*(i/n-.5)*.96,v=z+s*d*.48
       box(u,y,v,w/n*.21,h,d*.077,red)
       if(detail){
         box(u,y+.77*h,v,w/n*.61,h*.19,d*.12,bronze,1.34)
         box(u,y+.12*h,v,w/n*.26,h*.06,d*.095,gold)
         if(i<n){
           for(let r=1;r<=3;r++)box(u+(r*.24*w/n),y+h*.24,z+s*d*.424,w/n*.045,h*.61,.38,black)
           light(u+.48*w/n,y+.54*h,z+s*d*.454,h*.87,.68)
         }
       }
     }
     if(detail)for(let i=1;i<5;i++)box(x+s*w*.47,y,z+(i-3)*d*.19,1.36,h,1.28,red)
   }
   box(x,y+h*.88,z,w*1.07,h*.1,d*1.1,black)
   box(x,y+h*.97,z,w*1.1,h*.06,d*1.13,gold)
   tiles(x,y+h*1.12,z,w*1.29,d*1.41,h*.66,detail)
 }
 for(let j=0;j<10;j++)terrace(0,85+j*8,0,13+j*24,12+j*15,8)
 box(0,165,0,244,2,156,stone)
 light(0,84,0,40,2.5)
 hall(0,167,-9,92,56,22)
 hall(0,203,-9,65,31,12)
 for(let s of [-1,1]){
   hall(s*87,167,-10,34,66,12)
   for(let t of [-1,1]){
     const x=s*102,z=t*60
     hall(x,167,z,26,23,13)
     hall(x,189,z,17,14,7)
     hall(s*59,167,z,48,14,7)
     for(let i=0;i<28;i++){
       let u=s*(6+4*i)
       box(u,167,t*76,1,2.6,1,bronze);light(u,170,t*76,4,.92)
     }
     box(s*60,168,t*76,112,.4,.5,gold)
   }
 }
 for(let i=0;i<14;i++)box(0,165+.47*i,78-i*2,28,.56,2.1,stone)
 // Walled city
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
   const x=-154+i*14,z=45+j*14
   if(abs(i)<2&&abs(j)<2)continue
   if(!i||!j)continue
   const y=land(x,z)
   hall(x,y,z,8+rand()*2,6,3+rand()*2,false)
   light(x,y+3,z+4,5,1)
 }
 box(-154,4,45,46,4,41,stone);hall(-154,8,45,34,23,12)
 for(let s of [-1,1]){
   box(-154,4,45+s*80,162,7,3,stone)
   box(-154+s*80,4,45,3,7,162,stone)
   hall(-154,11,45+s*80,17,9,7,false)
   for(let i=-80;i<=80;i+=5){
     light(-154+i,12,45+s*80,4,.92);light(-154+s*80,12,45+i,4,.92)
   }
 }
 for(let i=0;i<9500;i++){
   let x=rand()*1290-645,z=rand()*1200-600,y=land(x,z)
   if(y>2&&y<50&&noise(x/65,z/65)>.55)light(x,y+3,z,2+rand()*3,rand()*.8+.25)
 }
 for(let z=-660;z<615;z+=3){
   for(let s of [-1,1]){
     const x=river(z)+s*39,y=land(x,z)
     if(y>1&&y<68)light(x,y+2,z,2.3,.65)
   }
 }
 // Terracotta formations
 function guard(x,y,z){
   const clay=[.37,.32,.245], armor=[.146,.174,.166]
   function oval(y0,h,w,d,w2,d2,col){
     function pt(i,y,w,d){return [x+w*sin(i*tau/9),y,z+d*cos(i*tau/9)]}
     for(let i=0;i<9;i++){
       const a=pt(i,y0+h,w2,d2),b=pt(i+1,y0+h,w2,d2)
       const k=.71+cos((i-1)*tau/9)*.39
       quad(pt(i,y0,w,d),pt(i+1,y0,w,d),b,a,col,k)
       tri(a,b,[x,y0+h,z],col)
     }
   }
   box(x,y,z,3,.45,2.4,stone)
   for(let s of [-1,1]){
     box(x+s*.58,y+.42,z,.72,2.5,.97,clay)
     box(x+s*1.33,y+3.43,z,.66,1.94,.85,clay)
     box(x+s*1.25,y+3.51,z+.52,.72,.72,1.47,clay)
   }
   box(x,y+2.1,z,2.54,1.6,1.69,clay,.76)
   box(x,y+3.46,z,2,2.02,1.35,armor,1.2)
   box(x,y+3.49,z,2.25,.32,1.51,bronze)
   oval(y+5.42,.45,.56,.53,.42,.41,clay)
   oval(y+5.79,.68,.48,.52,.73,.69,clay)
   oval(y+6.47,.67,.73,.69,.67,.65,clay)
   oval(y+6.93,.27,.78,.71,.72,.71,black)
   oval(y+7.2,.26,.71,.69,.4,.46,armor)
   oval(y+7.45,.37,.33,.33,.25,.26,black)
   box(x,y+6.2,z+.66,.22,.44,.26,clay,.45)
   box(x,y+6.07,z+.61,.49,.08,.11,armor)
   for(let s of [-1,1]){
     box(x+.32*s,y+6.47,z+.602,.32,.065,.08,black)
     box(x+.32*s,y+6.59,z+.63,.44,.085,.13,armor)
     box(x+.71*s,y+6.24,z,.16,.38,.27,clay)
     box(x+s*1.23,y+5.06,z,.81,.42,1.08,armor)
   }
   for(let i=0;i<4;i++)box(x,y+3.9+i*.36,z+.73+i*.025,2.09+i*.07,.063,.09,bronze)
   for(let i=-1;i<=1;i++)box(x+i*.5,y+3.87,z+.76,.067,1.48,.126,armor)

 }
 for(let s of [-1,1]){
   for(let i=0;i<8;i++)for(let j=0;j<8;j++)guard(s*(140+i*6),139+j*1.4,103-8*j)
   for(let z of [-102,0,140]){
     let x=s*(219+rand()*40),y=131+rand()*60
     for(let i=0;i<5;i++)box(x,y+i*4,z,6+7*i,4,6+6*i,stone)
     hall(x,y+20,z,26,20,11)
   }
 }
 for(let i=0;i<450;i++){
   const a=rand()*tau,r=75+rand()*229,x=r*sin(a),z=r*cos(a),y=69+rand()*103,w=rand()**4*5+.6
   if(abs(x)<130&&abs(z)<86||abs(x)>132&&z>39&&z<113)continue
   for(let j=0;j<5;j++){
     const p=i=>[x+w*cos(i*tau/5),y+.34*w*cos(3*i),z+w*sin(i*tau/5)]
     tri(p(j),p(j+1),[x,y-w*1.72,z],black,.74+j*.18)
     tri(p(j),p(j+1),[x,y+w*.7,z],stone,.46+j*.12)
   }
 }
 // Entry corridor and two moving bronze leaves
 box(0,192,572,51,8,108,stone)
 box(0,225,577,47,6,100,black)
 for(let j=0;j<16;j++)for(let i=-3;i<=3;i++)
   box(i*6,200,523+j*6,5.95,.12,5.92,tint(stone,.49+rand()*.27))
 for(let s of [-1,1]){
   box(s*22,198,577,5,28,100,stone)
   box(s*17,198,530,14,28,6,black)
   for(let i=0;i<8;i++){
     const z=533+i*12
     box(s*17,200,z,4,24,4,red)
     box(s*17,220,z,5,4,5,bronze,1.6)
     box(s*14,200,z,1.4,6,1.4,bronze)
     box(s*14,206,z,2,1.3,2,lamp,.3)
     light(s*14,207,z+1,16,1.5)
   }
   flush(s<0?2:3)
   const x=s*5
   box(x,200,530,10,25,1,bronze)
   for(let j=0;j<3;j++){
     box(x,201+j*8,530.6,8.6,6.8,.42,[.075,.16,.158])
     box(x,201.5+j*8,530.85,7.5,5.8,.15,bronze)
     box(x,201.8+j*8,531,6.9,5.2,.15,[.086,.18,.16])
     for(let i=0;i<5;i++)box(x-4+i*2,200.23+j*8,531,.53,.53,.44,gold)
   }
   for(let i=0;i<26;i++)box(x+2.15*cos(i*tau/26),212+2.15*sin(i*tau/26),531.2,.52,.51,.49,gold)
   flush(0)
 }
 // Armillary rings with divisions
 flush(4)
 function ring(r,tilt,offset,phase){
   function point(t,r,y=0){
     const a=r*cos(t),b=r*sin(t)
     return [a*cos(phase)+b*cos(tilt)*sin(phase),offset+b*sin(tilt)+y,-a*sin(phase)+b*cos(tilt)*cos(phase)]
   }
   for(let i=0;i<360;i++){
     const a=i*tau/360,b=(i+1)*tau/360
     quad(point(a,r),point(b,r),point(b,r+6),point(a,r+6),bronze)
     quad(point(a,r),point(b,r),point(b,r,3),point(a,r,3),gold)
     quad(point(a,r),point(b,r),point(b,r-1),point(a,r-1),gold)
     const d=i%10?4:12
     quad(point(a,r),point(a+.003,r),point(a+.003,r-d),point(a,r-d),gold)
     if(!(i%30)){const p=point(a,r-9);box(...p,4,4,4,lamp)}
   }
 }
 ring(359,.225,363,.1);ring(390,.225,363,.1);ring(311,-.34,380,-.32)
 ring(82,1.16,383,.46);ring(87,-.78,383,.52);ring(95,.15,383,0)
 flush(5)
 for(let i=0;i<8000;i++){
   let a=rand()*tau,b=.09+rand()*1.46
   vertex([cos(a)*cos(b),sin(b),sin(a)*cos(b)],[rand()**5*3+.53,rand(),0])
 }
 flush(6)
 for(const [p,c] of lights)vertex(p,c)
 flush(7)
 for(let i=0;i<3200;i++)vertex([rand()*940-470,rand()*410,rand()*895-315],[rand()*1.12+.28,rand(),0])
 flush()
}
