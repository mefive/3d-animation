import {chromium} from 'playwright-core'
import {build} from 'esbuild'
const {outputFiles:[code]}=await build({stdin:{contents:`
import {createRenderer} from './src/render.js'
import {view,pose} from './src/route.js'
const canvas=document.querySelector('canvas')
const draw=createRenderer(canvas)
window.show=(i,t)=>draw(t<0?view(i):pose(i,t),4,i===0?(t<0?.26:Math.min(1,Math.max(0,(t-.26)*2.2))):1,0)
`,resolveDir:process.cwd()},bundle:true,write:false,loader:{'.glsl':'text'}})
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--enable-unsafe-swiftshader']})
try{
 const publish=process.argv.includes('publish')
 const p=await b.newPage({viewport:publish?{width:1536,height:864}:{width:920,height:520}})
 p.on('pageerror',console.error);p.on('console',m=>console.log(m.text()))
 await p.setContent('<body style="margin:0;overflow:hidden"><canvas style="width:100vw;height:100vh"></canvas>')
 await p.addScriptTag({content:code.text})
 for(let i of [6,0,1,2,3,4,5]){
   for(let t of process.argv.includes('all')?[-1,0,1]:[-1]){
     await p.evaluate(([i,t])=>window.show(i,t),[i,t])
     await p.screenshot({path:publish?'assets/'+i+'.jpg':'test-output/'+i+(t<0?'':'-'+t)+'.jpg',quality:publish?86:92})
   }
 }
}finally{await b.close()}
