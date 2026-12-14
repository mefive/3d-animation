attribute vec3 pos, rgb;
uniform vec3 eye, forward, side, up;
uniform vec2 focal;
uniform float time, door, pixels;
uniform mediump int mode;
varying vec3 color,point;
void main(){
  vec3 p=pos;
  color=rgb;
  if(mode==8){
    gl_Position=vec4(p.xy,.99999,1.);
    point=forward+side*p.x/focal.x+up*p.y/focal.y;
    return;
  }
  if(mode==2||mode==3)p.x+=door*(mode==2?-10.:10.);
  if(mode==4||mode==5){
    float a=time*(mode==5?.004:.021);
    p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    if(mode==5)p=eye+p*2800.;
  }
  if(mode==7){
    p.x+=sin(time*.34+p.y)*2.;
    p.y+=sin(time*.43+p.x)*3.;
  }
  point=p-eye;
  float z=dot(point,forward);
  gl_Position=vec4(vec2(dot(point,side),dot(point,up))*focal,1.00016*z-.6,z);
  gl_PointSize=mode==5?rgb.x*pixels*.0027:clamp(pixels*rgb.x/max(.01,z),1.,135.);
}
