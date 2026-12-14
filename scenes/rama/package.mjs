import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'

const cwd = import.meta.dirname
const { name, version } = JSON.parse(await readFile(join(cwd, 'package.json'), 'utf8'))
const base = name.replace(/^@/, '').replace('/', '-') + '-' + version
const dest = join(cwd, 'artifacts')
await mkdir(dest, { recursive: true })
const staging = await mkdtemp(join(dest, '.pack-'))
try {
  // npm runs prepack, which rebuilds the offline page and tests the simulation.
  execFileSync(process.execPath, [
    process.env.npm_execpath, 'pack', '--workspaces=false', '--pack-destination', staging
  ], { cwd, stdio: 'inherit' })
  execFileSync('zip', ['-qX', join(staging, base + '.zip'), 'rama.html'], {
    cwd: join(cwd, 'dist'), stdio: 'inherit'
  })
  for (const ext of ['.tgz', '.zip']) {
    await rename(join(staging, base + ext), join(dest, base + ext))
    console.log('artifacts/' + base + ext)
  }
} finally {
  await rm(staging, { recursive: true, force: true })
}
