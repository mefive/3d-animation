import {build} from 'esbuild'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const {outputFiles:[bundle]}=await build({
 entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',target:['safari11','chrome58'],minify:true,loader:{'.glsl':'text'}
})
const style=await readFile("src/style.css","utf8"); let html=await readFile('src/shell.html','utf8')
for(const name of ['cover','0','1','2','3','4','5','6']) {
 const file=await readFile('assets/'+name+'.jpg')
 html=html.replace('@'+name+'@','data:image/jpeg;base64,'+file.toString('base64'))
}
html=html.replace('/* STYLE */',()=>style).replace('/* MAIN */',()=>bundle.text.replaceAll('</script','<\\/script'))
await mkdir('dist',{recursive:true})
for(const dest of ['qin.html','dist/qin.html'])await writeFile(dest,html)
