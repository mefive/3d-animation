#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#import <simd/simd.h>
#include <cmath>
#include <vector>
#include <fstream>
#include <map>
#include <string>
#include <chrono>
using namespace std;
using namespace simd;
using V=float3;
using F=float4;
struct Params{F eye,front,right,up,light,shX,shY,shZ,extra,offset;};
struct Group {int start,n; V lo,hi;};
struct Pose {float x,y,z,a,b,c,l;};
struct Inst {F xyzr,dims;};
struct Batch{string name;Group mesh;vector<Inst> models;};
struct Draw {Group mesh;int start,n;};
struct Surface {id<MTLTexture> color,depth;int w,h;};
using Pipeline=id<MTLRenderPipelineState>;
using Clock=std::chrono::steady_clock;
id<MTLDevice> dev;
id<MTLCommandQueue> gpuQueue;
id<MTLLibrary> lib;
id<MTLDepthStencilState> test;
Pipeline lightPS,skyPS,mainPS,postPS,copyPS;
int samples=4;float jitterX=0,jitterY=0;
id<MTLBuffer> vertices;
id<MTLTexture> sun,output,blankTex,sumTex;
vector<Batch>batches;
vector<Pose>poses;
Surface full,mirror;
map<string,Group> groups;
int W,H,N;string name;
const auto hdr=MTLPixelFormatRGBA16Float;
const auto depthFormat=MTLPixelFormatDepth32Float;
const auto finalColor=MTLPixelFormatBGRA8Unorm;
void check(bool ok,string msg){if(!ok){fprintf(stderr,"ERROR %s\n",msg.c_str());exit(1);}}
struct In:ifstream{
 In(string f):ifstream(f,ios::binary){check(good(),f);}
 template<class T>T get(){T v;read((char*)&v,sizeof(T));check(good(),"read");return v;}
 string label(){char s[40];read(s,40);return string(s);}
 V xyz(){float x=get<float>(),y=get<float>(),z=get<float>();return V{x,y,z};}
};
void load(){
 In in("mesh.bin");int c=in.get<int>();vector<F> vert;
 while(c--){
  string key=in.label();int n=in.get<int>();V lo=in.xyz(),hi=in.xyz();
  groups[key]={(int)vert.size(),n,lo,hi};
  vert.resize(vert.size()+n);in.read((char*)&vert[vert.size()-n],n*16);
 }
 vertices=[dev newBufferWithBytes:vert.data() length:vert.size()*16 options:MTLResourceStorageModeShared];
 In shot(name+".bin");N=shot.get<int>();int n=shot.get<int>();
 while(n--){
  Batch b;b.name=shot.label();b.mesh=groups.at(b.name);
  int m=shot.get<int>();b.models.resize(m);shot.read((char*)b.models.data(),m*sizeof(Inst));batches.push_back(std::move(b));
 }
 poses.resize(N);shot.read((char*)poses.data(),N*sizeof(Pose));check(shot.good(),"camera");
}
id<MTLTexture> tex(int w,int h,MTLPixelFormat fmt, bool read=false){
 auto d=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:fmt width:w height:h mipmapped:NO];
 d.storageMode=read?MTLStorageModeShared:MTLStorageModePrivate;
 d.usage=MTLTextureUsageRenderTarget|MTLTextureUsageShaderRead;
 return [dev newTextureWithDescriptor:d];
}
Surface surface(int w,int h){return {tex(w,h,hdr),tex(w,h,depthFormat),w,h};}
Pipeline pipeline(NSString*vs,NSString*fs,MTLPixelFormat col,bool z){
 MTLRenderPipelineDescriptor*d=[MTLRenderPipelineDescriptor new];
 d.vertexFunction=[lib newFunctionWithName:vs];
 if(fs)d.fragmentFunction=[lib newFunctionWithName:fs];
 d.colorAttachments[0].pixelFormat=col;
 if([fs isEqualToString:@"postFS"]){
  auto a=d.colorAttachments[0];a.blendingEnabled=YES;
  a.sourceRGBBlendFactor=MTLBlendFactorOne;a.destinationRGBBlendFactor=MTLBlendFactorOne;
  a.sourceAlphaBlendFactor=MTLBlendFactorOne;a.destinationAlphaBlendFactor=MTLBlendFactorOne;
 }
 if(z)d.depthAttachmentPixelFormat=depthFormat;
 NSError*err=nil;auto ps=[dev newRenderPipelineStateWithDescriptor:d error:&err];
 if(!ps){NSLog(@"%@",err);exit(2);}
 return ps;
}
void setup(int shadow){
 dev=MTLCreateSystemDefaultDevice();check(dev!=nil,"Metal GPU");
 gpuQueue=[dev newCommandQueue];NSError*err=nil;
 NSString*source=[NSString stringWithContentsOfFile:@"../../../production/walls/light.metal" encoding:NSUTF8StringEncoding error:&err];
 check(source!=nil,"shader");
 #ifdef SIX_GATES
 source=[@"#define SIX_GATES 1\n" stringByAppendingString:source];
#endif
 lib=[dev newLibraryWithSource:source options:nil error:&err];if(!lib){NSLog(@"%@",err);exit(2);}
 lightPS=pipeline(@"shadowVS",nil,MTLPixelFormatInvalid,true);
 skyPS=pipeline(@"fullVS",@"skyFS",hdr,true);
 mainPS=pipeline(@"mainVS",@"mainFS",hdr,true);
 postPS=pipeline(@"fullVS",@"postFS",hdr,false);
 copyPS=pipeline(@"fullVS",@"copyFS",finalColor,false);
 auto z=[MTLDepthStencilDescriptor new];z.depthCompareFunction=MTLCompareFunctionGreater;z.depthWriteEnabled=true;
 test=[dev newDepthStencilStateWithDescriptor:z];
 full=surface(W,H);mirror=surface(W/2,H/2);
 sumTex=tex(W,H,hdr);output=tex(W,H,finalColor,true);blankTex=tex(1,1,hdr);sun=tex(shadow,shadow,depthFormat);
 load();
}
Params params(float frame,bool flipped){
 frame=std::clamp(frame,0.f,float(N-1));int a0=(int)frame;
 Pose p=poses[a0],q=poses[std::min(a0+1,N-1)];
 for(int j=0;j<7;j++)((float*)&p)[j]+=(((float*)&q)[j]-((float*)&p)[j])*(frame-a0);
 V eye={p.x,p.y,p.z};V dir=normalize(V{p.a,p.b,p.c}-eye);V right=normalize(cross(dir,V{0,0,1})),up=cross(right,dir);
 if(flipped){eye.z=-5-eye.z;dir.z*=-1;up.z*=-1;}
 bool wide=name=="city"||name=="return";
 bool corner=name=="corner";
 V L=normalize(V{.91,-.42,.39});
 if(name=="east")L=normalize(V{.42,-.94,.38});
 if(name=="west")L=normalize(V{-.93,.42,.45});
 if(name=="north")L=normalize(V{-.97,-.10,.34});
 if(name=="wall")L=normalize(V{.82,-.36,.33});
#ifdef SIX_GATES
 if(name=="chao")L=normalize(V{-.78,-.78,.42});
 if(name=="xizhi"||name=="west")L=normalize(V{-.90,.78,.57});
 if(name=="anding")L=normalize(V{-.79,.47,.63});
 if(name=="market"||name=="fucheng")L=normalize(V{.8,-.55,.49});
 if(corner)L=normalize(V{.83,.63,.42});
#endif
 float radius=wide?6500:(corner?138:name=="front"?245:name=="wall"?160:169);
 V O=wide?V{0,1150,0}:V{0,name=="front"?-112.f:name=="north"?-76.f:0.f,0};
#ifdef SIX_GATES
 if(corner){O={88,0,1};radius=224;}
 if(name=="market"){O={0,148,0};radius=211;}
 if(name=="xizhi"){O={0,55,0};radius=138;}
#endif
 V tx=normalize(cross(L,V{0,0,1}))/radius,ty=normalize(cross(tx,L))/radius,tz=L/(radius*3);
 float fy=2*p.l*W/(36*H),fx=p.l/18;
 float density=wide?.0000047f:name=="wall"?.00114f:name=="front"?.00040f:name=="west"?.00046f:.00062f;
 return {make_float4(eye,wide?8.f:.24f),make_float4(dir,frame/24.f),make_float4(right,fx),make_float4(up,fy),make_float4(L,radius),make_float4(tx,-dot(tx,O)),make_float4(ty,-dot(ty,O)),make_float4(tz,.5f-dot(tz,O)),F{(flipped?2.f:1.f)/W,(flipped?2.f:1.f)/H,density,flipped?-1.f:1.f},F{jitterX*2/W,jitterY*2/H,1.f/samples,0}};
}
void drawMeshes(id<MTLRenderCommandEncoder> enc,Params c,bool shadow,bool flip){
 vector<Draw> draws;vector<Inst> list;
 for(auto&b:batches){
  if(b.name=="Water"&&(shadow||flip))continue;
  if(shadow&&(b.name=="Field"||b.name=="Park"||b.name=="Road"||b.name=="Swift"))continue;
  auto m=b.mesh;
  int start=(int)list.size();
  for(auto&obj:b.models){
   V scale=obj.dims.xyz;
   float radius=length((m.hi-m.lo)*scale)*.51;
   V ctr=(m.hi+m.lo)*scale*.5;
   float a=obj.xyzr.w;
   V wp=obj.xyzr.xyz+V{ctr.x*std::cos(a)-ctr.y*std::sin(a),ctr.x*std::sin(a)+ctr.y*std::cos(a),ctr.z};
   radius+=std::abs(obj.dims.w)*c.front.w;
   V rel=wp-c.eye.xyz;
   if(!shadow){
    float z=dot(rel,c.front.xyz);
    if(z+radius<0||fabsf(dot(rel,c.right.xyz))>z/c.right.w+radius*1.61||fabsf(dot(rel,c.up.xyz))>z/c.up.w+radius*1.6)continue;
   }else if(fabsf(dot(make_float4(wp,1.f),c.shX))>1+radius/c.light.w||fabsf(dot(make_float4(wp,1.f),c.shY))>1+radius/c.light.w)continue;
   list.push_back(obj);
  }
  int n=int(list.size())-start;if(n)draws.push_back({m,start,n});
 }
 if(list.empty())return;
 id<MTLBuffer> buffer=[dev newBufferWithBytes:list.data() length:list.size()*sizeof(Inst) options:MTLResourceStorageModeShared];
 [enc setVertexBuffer:vertices offset:0 atIndex:0];[enc setVertexBuffer:buffer offset:0 atIndex:1];
 [enc setVertexBytes:&c length:sizeof(c) atIndex:2];
 for(auto&d:draws)[enc drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:d.mesh.start vertexCount:d.mesh.n instanceCount:d.n baseInstance:d.start];
}
MTLRenderPassDescriptor* begin(id<MTLTexture> t,id<MTLTexture> d){
 auto p=[MTLRenderPassDescriptor renderPassDescriptor];
 if(t){p.colorAttachments[0].texture=t;p.colorAttachments[0].loadAction=MTLLoadActionDontCare;p.colorAttachments[0].storeAction=MTLStoreActionStore;}
 if(d){p.depthAttachment.texture=d;p.depthAttachment.clearDepth=0;p.depthAttachment.loadAction=MTLLoadActionClear;p.depthAttachment.storeAction=MTLStoreActionStore;}
 return p;
}
void frame(int f,bool first){
 auto cmd=[gpuQueue commandBuffer];
 const float jit[8][2]={{-.125f,.375f},{-.375f,-.125f},{.375f,.125f},{.125f,-.375f},{-.438f,.17f},{.17f,.438f},{.438f,-.17f},{-.17f,-.438f}};
 for(int sub=0;sub<samples;sub++){
 jitterX=samples>1?jit[sub][0]:0;jitterY=samples>1?jit[sub][1]:0;
 float ft=f+((sub+.5f)/samples-.5f)*.32f;
 Params c=params(ft,false);
 if((first||W>1600)&&sub==0){
  auto enc=[cmd renderCommandEncoderWithDescriptor:begin(nil,sun)];
  [enc setRenderPipelineState:lightPS];[enc setDepthStencilState:test];drawMeshes(enc,c,true,false);[enc endEncoding];
 }
 for(int i=1;i>=0;--i){
  bool reflect=i==1;
  if(i&&(name=="city"||name=="return"||name=="wall"||name=="chong"))continue;
  auto surf=reflect?mirror:full;
  Params sp=params(ft,reflect);
  if(name=="city"||name=="return"||name=="wall"||name=="chong")sp.extra.w=0;
  auto enc=[cmd renderCommandEncoderWithDescriptor:begin(surf.color,surf.depth)];
  [enc setFragmentBytes:&sp length:sizeof(sp) atIndex:2];
  [enc setRenderPipelineState:skyPS];[enc drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:3];
  [enc setFragmentTexture:sun atIndex:0];[enc setFragmentTexture:reflect?blankTex:mirror.color atIndex:1];
  [enc setRenderPipelineState:mainPS];[enc setDepthStencilState:test];
  drawMeshes(enc,sp,false,reflect);[enc endEncoding];
 }
 auto resolve=begin(sumTex,nil);
 resolve.colorAttachments[0].loadAction=sub?MTLLoadActionLoad:MTLLoadActionClear;
 auto post=[cmd renderCommandEncoderWithDescriptor:resolve];
 [post setRenderPipelineState:postPS];[post setFragmentBytes:&c length:sizeof(c) atIndex:2];
 [post setFragmentTexture:full.color atIndex:0];[post setFragmentTexture:full.depth atIndex:1];
 [post drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:3];[post endEncoding];
 }
 auto finish=[cmd renderCommandEncoderWithDescriptor:begin(output,nil)];
 [finish setRenderPipelineState:copyPS];[finish setFragmentTexture:sumTex atIndex:0];
 [finish drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:3];[finish endEncoding];
 [cmd commit];[cmd waitUntilCompleted];if(cmd.error){NSLog(@"%@",cmd.error);exit(3);}
}
int main(int argc,char**argv){@autoreleasepool{
 if(argc<6){fprintf(stderr,"usage: paint shot width first end step\n");return 1;}
 name=argv[1];W=atoi(argv[2]);H=W*9/16;int st=atoi(argv[3]),end=atoi(argv[4]),step=atoi(argv[5]);
 samples=argc>6?std::clamp(atoi(argv[6]),1,8):W>1600?4:1;setup(W>=1920?6144:3072);
 vector<char> pixels(W*H*4);int count=0;
 auto t=Clock::now();
 for(int i=st;i<std::min(N,end);i+=step){@autoreleasepool{
  frame(i,i==st);
  [output getBytes:pixels.data() bytesPerRow:W*4 fromRegion:MTLRegionMake2D(0,0,W,H) mipmapLevel:0];
  if(fwrite(pixels.data(),1,pixels.size(),stdout)!=pixels.size())return 4;
  if((++count)%24==0||count==1)fprintf(stderr,"%s %d/%d  %.2fs\n",name.c_str(),i+1,N,chrono::duration<double>(Clock::now()-t).count());
 }}
 fprintf(stderr,"rendered %d in %.2fs\n",count,chrono::duration<double>(Clock::now()-t).count());
}}
