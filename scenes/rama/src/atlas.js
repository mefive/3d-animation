import * as T from 'three'
export const tau=Math.PI*2
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export const point=(a,r,z)=>new T.Vector3(Math.sin(a)*r,-Math.cos(a)*r,-z)
export const polar=p=>[Math.atan2(p.x,-p.y),Math.hypot(p.x,p.y),-p.z]
export const cities=[
 ['伦敦',-.32,10,'全息档案馆','这套装备有三个支脚，可能是为三足生物设计的。',[.29,.76,1.]],
 ['巴黎',.51,15,'棱镜大厅','三道三角形光环在不同的平面上旋转。',[1.,.55,.22]],
 ['北京',1.49,11,'几何展厅','三根棱柱围绕中央的立方体旋转。',[.3,1.,.68]],
 ['东京',2.56,16,'装配车间','六组机械臂在车间两侧轮流作业。',[1.,.43,.28]],
 ['罗马',-1.7,15.5,'环形广场','三重圆环转动的周期各不相同。',[.66,.56,1.]],
 ['莫斯科',-2.69,10.5,'能源站','三根管道围绕发光的球体排列。',[.97,.83,.36]],
 ['纽约岛',.12,25,'中央塔群','三座塔楼的模型围绕中心缓慢转动。',[.3,.94,.94]]
]
export const phases=['沉睡','解冻','风暴','黎明','运转','活跃','加速','离去']
export const destinations=[
 ['中央轮毂',0,.4,2.55,'fly',-.382,'从诸神阶梯俯瞰罗摩'],
 ['北部平原',-.18,7.996,7.1,'walk',.18,'沿地面奔跑，抬头看对岸的城市'],
 ...cities.map(([name,a,z,desc])=>[name,a,0,z-.093,'walk',.11,desc]),
 ['圆柱海',.12,0,21.9,'boat',.065,'驾驶探险艇驶向纽约岛'],
 ['南方巨崖',.145,0,30.0025,'walk',-.17,'从五百米高的崖顶眺望海面',Math.PI],
 ['南部平原',.36,0,34.98,'walk',.02,'寻找平原上唯一的花'],
 ['南极尖锥',.65,2.67,41.3,'fly',.53,'观察七根尖锥之间的放电'],
 ['中轴线',0,.014,5.4,'bike',0,'驾驶蜻蜓号穿越低重力区'],
 ['伦敦档案馆',-.32,0,9.98,'walk',.27,'走进大厅，查看全息模型']
]
export const modes={fly:'自由飞行',walk:'步行',boat:'探险艇',bike:'蜻蜓号'}
export const distance2D=(a,z,b,w)=>Math.hypot(wrap(a-b)*8,z-w)
export function cityAt(a,z){
 return cities.findIndex(([,b,w])=>distance2D(a,z,b,w)<1.65)
}
export function island(a,z){return distance2D(a,z,.12,25)<1.72}
export function openSea(a,z){return z>20&&z<30&&!island(a,z)}
export function surface(a,z){
 if(z>=30)return 7.5
 if(island(a,z))return 7.942
 return 8
}
export function wave(a,z,t,intensity){
 const u=a*8
 return (.0016*Math.sin(16*u+14*z+t*2.2)+.0011*Math.sin(12*u-19*z+t*2.7)+.0008*Math.sin(29*u+15*z-t*4))*(1+intensity*3)
}
