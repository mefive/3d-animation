const fs = require('node:fs'), crypto=require('node:crypto'), vm=require('node:vm');
const {places,sources} = vm.runInNewContext(['places.js','sources.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+'\n;({places,sources})');
const photo={},rows=[];
const csv=(file,values)=>fs.writeFileSync(file,'\ufeff'+values.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n');
const pathFor=i=>'artifacts/P'+String(i).padStart(3,'0')+'.jpg';
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const local=fs.existsSync('artifacts/photo.json')?JSON.parse(fs.readFileSync('artifacts/photo.json')):null;
for(const [name,x,y,zoom,note,refs,photos] of places){
 for(const ref of refs.split(' ')) if(!sources[ref])throw Error(ref);
 for(const [i,label] of photos){
  if(!photo[i]){
   const [url,caption]=local?local[i]:vm.runInNewContext(fs.readFileSync('photos.js','utf8')+';photos['+i+'].slice(2,4)');
   photo[i]=[pathFor(i),i>=285?'e0':'e4',url,caption.slice(0,4),hash(pathFor(i))];
  }
  const [file,key,url,year,sha]=photo[i];rows.push([name,label,year,file,sources[key][1],url,sha,x,y])
 }
}
fs.writeFileSync('photos.js','const photos = '+JSON.stringify(photo,null,1)+';\n');
csv('街景照片索引.csv',[['地点','画面','图注年份（待核）','本地路径','图集','图片网址','SHA256','查图中心X（像素）','查图中心Y（像素）'],...rows]);
const urls={'beijing1950.jpg':'https://upload.wikimedia.org/wikipedia/commons/3/37/Beijing_1950.jpg','walls.pdf':sources.d0[1].split('#')[0],'bridge.pdf':sources.k0[1].split('#')[0]};
for(const f of fs.readdirSync('artifacts/tiles')){
 const [,layer,x,y,ext]=f.match(/^(.+)_(\d+)_(\d+)\.(jpg|png)$/);
 urls['tiles/'+f]='https://gis.sinica.edu.tw/beijing/file-exists.php?img='+[layer,ext,16,x,y].join('-')
}
csv('地图与文献索引.csv',[['本地路径','来源网址','SHA256'],...Object.entries(urls).map(([p,u])=>['artifacts/'+p,u,hash('artifacts/'+p)])]);
console.log(places.length,Object.keys(photo).length,rows.length,Object.keys(urls).length,fs.readdirSync('artifacts').filter(f=>/^P.*jpg/.test(f)&&!Object.values(photo).some(p=>p[0].endsWith(f))));
