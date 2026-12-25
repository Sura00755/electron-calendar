import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const require = createRequire(import.meta.url)
const electron = createRequire(require.resolve('electron'))
const { downloadArtifact } = electron('@electron/get')
const { version } = electron('./package.json')
const dist = resolve('node_modules/electron/dist')

process.env.ELECTRON_MIRROR ||= 'https://npmmirror.com/mirrors/electron/'
const archive = await downloadArtifact({
  artifactName: 'electron',
  version,
  platform: 'win32',
  arch: 'x64',
  checksums: electron('./checksums.json'),
})

// Use Windows tar because Electron 33's ZIP installer can exit early on Node 26.
mkdirSync(dist, { recursive: true })
execFileSync('tar.exe', ['-xf', archive, '-C', dist])
writeFileSync('node_modules/electron/path.txt', 'electron.exe')

execFileSync(process.execPath, [
  require.resolve('prebuild-install/bin.js'),
  '--runtime=electron',
  '--target=' + version,
  '--download=https://registry.npmmirror.com/-/binary/better-sqlite3/v{version}/{name}-v{version}-{runtime}-v{abi}-{platform}-{arch}.tar.gz',
], { cwd: 'node_modules/better-sqlite3', stdio: 'inherit' })

execFileSync(require('electron'), ['-e', "require('better-sqlite3')(':memory:').close()"], {
  env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
  stdio: 'inherit',
})

