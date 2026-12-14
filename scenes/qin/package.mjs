import {execFileSync} from 'node:child_process'
import {mkdir,readFile} from 'node:fs/promises'
const {version,name}=JSON.parse(await readFile('package.json'))
await mkdir('artifacts',{recursive:true})
execFileSync('zip',['-j','artifacts/'+name+'-'+version+'.zip','qin.html','README.md'])
execFileSync('npm',['pack','--pack-destination','artifacts'],{stdio:'inherit'})
