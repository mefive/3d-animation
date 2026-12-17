import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const { outputFiles: [js] } = await build({
  absWorkingDir: import.meta.dirname,
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  plugins:[{name:'packed-models',setup(api){
    api.onLoad({filter:/\.glb$/},async ({path})=>({
      contents:gzipSync(await readFile(path),{level:8}),loader:'binary'
    }))
  }}],
  loader: { '.glsl': 'text' }
})
const license = await readFile(new URL('../LICENSE', import.meta.resolve('three')), 'utf8')
const shell = await readFile(new URL('./src/shell.html', import.meta.url), 'utf8')
const placeholder = '/* bundled */'
if (!shell.includes(placeholder)) throw new Error('页面模板缺少脚本插入位置')
const html = shell
  .replace('</head>', '<!-- Three.js\n' + license + '-->\n</head>')
  .replace(placeholder, () => js.text.replaceAll('</script', '<\\/script'))

await mkdir(new URL('./dist/', import.meta.url), { recursive: true })
await Promise.all(['./beijing-1951-v5.html', './dist/beijing-1951-v5.html'].map(path =>
  writeFile(new URL(path, import.meta.url), html)
))
