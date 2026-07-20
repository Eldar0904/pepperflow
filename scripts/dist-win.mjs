import { spawnSync } from 'child_process'

process.env.CSC_IDENTITY_AUTO_DISCOVERY = 'false'

const build = spawnSync('npm', ['run', 'build'], { stdio: 'inherit', shell: true })
if (build.status !== 0) process.exit(build.status ?? 1)

const pack = spawnSync(
  'npx',
  ['electron-builder', '--win', '--config', 'electron-builder.yml'],
  { stdio: 'inherit', shell: true, env: process.env }
)
process.exit(pack.status ?? 1)
