import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import {readFile} from 'node:fs/promises'

const {name,version}=JSON.parse(await readFile('package.json'))
const artifact='artifacts/'+name+'-'+version
const html=await readFile('qin.html')
const options={maxBuffer:16*1024*1024}
for(const data of [
  await readFile('dist/qin.html'),
  execFileSync('unzip',['-p',artifact+'.zip','qin.html'],options),
  execFileSync('tar',['-xOf',artifact+'.tgz','package/qin.html'],options)
]){
  assert(data.equals(html),'打包后的网页内容有变化')
}
assert.equal(html.toString().match(/data:image\/jpeg;base64,/g)?.length,8)
console.log('PASS offline HTML, ZIP, TGZ')
