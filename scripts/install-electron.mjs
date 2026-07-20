import { downloadArtifact } from '@electron/get'
import { spawnSync } from 'child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'fs'
import { dirname, join, resolve } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const electronDir = resolve(__dirname, '../node_modules/electron')
const pkg = JSON.parse(readFileSync(join(electronDir, 'package.json'), 'utf-8'))
const version = pkg.version

const distPath = join(electronDir, 'dist')
const platformPath = process.platform === 'win32' ? 'electron.exe' : 'electron'
const executablePath = join(distPath, platformPath)
const pathFile = join(electronDir, 'path.txt')
const versionFile = join(distPath, 'version')

function isInstalled() {
  return existsSync(executablePath) && existsSync(pathFile) && existsSync(versionFile)
}

if (isInstalled()) {
  process.exit(0)
}

console.log(`Installing Electron ${version} binary...`)

const checksums = JSON.parse(readFileSync(join(electronDir, 'checksums.json'), 'utf-8'))

const zipPath = await downloadArtifact({
  version,
  artifactName: 'electron',
  platform: process.platform,
  arch: process.arch,
  checksums,
})

rmSync(distPath, { recursive: true, force: true })
mkdirSync(distPath, { recursive: true })

function extractWithTar() {
  const result = spawnSync('tar', ['-xf', zipPath, '-C', distPath], { stdio: 'inherit' })
  return result.status === 0 && existsSync(executablePath)
}

async function extractWithNode() {
  const { default: extract } = await import('extract-zip')
  await extract(zipPath, { dir: resolve(distPath) })
  return existsSync(executablePath)
}

const ok = extractWithTar() || (await extractWithNode())

if (!ok) {
  console.error(
    'Electron binary extraction failed. On Windows, allow Node.js through Defender Controlled Folder Access, then rerun: npm run postinstall'
  )
  process.exit(1)
}

writeFileSync(pathFile, platformPath)
writeFileSync(versionFile, `v${version}`)
console.log(`Electron ready (${readdirSync(distPath).length} files in dist/)`)
