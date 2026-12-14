import vertex from './vertex.glsl'
import fragment from './fragment.glsl'
import {world} from './world.js'

export function createRenderer(canvas){
 const g=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'high-performance'})
 if(!g)throw Error('无法使用 WebGL')
 const program=g.createProgram()
 for(const [kind,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
   const s=g.createShader(kind)
   g.shaderSource(s,src);g.compileShader(s)
   if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s))
   g.attachShader(program,s)
 }
 g.linkProgram(program)
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program))
 g.useProgram(program)
 const u={}
 for(let name of ['eye','forward','up','side','time','door','mode','focal','pixels'])u[name]=g.getUniformLocation(program,name)
 const pos=g.getAttribLocation(program,'pos'),rgb=g.getAttribLocation(program,'rgb')
 g.enableVertexAttribArray(pos);g.enableVertexAttribArray(rgb)
 const tex=g.createTexture()
 g.bindTexture(g.TEXTURE_2D,tex)
 const noise=new Uint8Array(256*256)
 for(let i=0;i<noise.length;i++)noise[i]=Math.random()*256
 g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,256,256,0,g.LUMINANCE,g.UNSIGNED_BYTE,noise)
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
 let checked=false
 const batches=[]
 function upload(data,mode){
   const buf=g.createBuffer()
   g.bindBuffer(g.ARRAY_BUFFER,buf)
   g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW)
   batches.push({buf,mode,count:data.length/6})
 }
 upload(new Float32Array([-1,-1,0,0,0,0,3,-1,0,0,0,0,-1,3,0,0,0,0]),8)
 const mobile=Math.min(innerWidth,innerHeight)<700
 world(upload,mobile)
 if(g.getError()!==g.NO_ERROR)throw Error('显存不足')
 g.blendFunc(g.ONE,g.ONE)
 let budget=mobile?680000:1750000,slow=0
 return function draw(cam,time,door,dt){
   if(dt>.059&&budget>380000){
     if(++slow>24){budget*=.66;slow=0}
   }
   let w=innerWidth,h=innerHeight,ratio=Math.min(devicePixelRatio||1,Math.sqrt(budget/(w*h)))
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
     canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
     g.viewport(0,0,canvas.width,canvas.height)
   }
   const {sin,cos}=Math, a=cam.yaw,b=cam.pitch
   const f=cam.zoom*Math.min(1.79,1.9*Math.pow(w/h,.72))
   g.uniform2f(u.focal,f*h/w,f)
   g.uniform1f(u.pixels,canvas.height*f*.62)
   g.uniform3fv(u.eye,cam.p)
   g.uniform3f(u.forward,sin(a)*cos(b),sin(b),-cos(a)*cos(b))
   g.uniform3f(u.side,cos(a),0,sin(a))
   g.uniform3f(u.up,-sin(a)*sin(b),cos(b),cos(a)*sin(b))
   g.uniform1f(u.time,time);g.uniform1f(u.door,door)
   g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.depthMask(true)
   g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
   for(const {buf,count,mode} of batches){
     const spark=mode>=5&&mode<8
     if(mode===5){g.enable(g.BLEND);g.depthMask(false)}
     if(mode!==8)g.enable(g.DEPTH_TEST)
     g.uniform1i(u.mode,mode)
     g.bindBuffer(g.ARRAY_BUFFER,buf)
     g.vertexAttribPointer(pos,3,g.FLOAT,false,24,0)
     g.vertexAttribPointer(rgb,3,g.FLOAT,false,24,12)
     g.drawArrays(spark?g.POINTS:g.TRIANGLES,0,count)
   }
   if(!checked&&(g.isContextLost()||g.getError()!==g.NO_ERROR))throw Error('三维渲染已中断')
   checked=true
 }
}
