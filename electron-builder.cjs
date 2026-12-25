const { execFileSync } = require('node:child_process')
const { createHash } = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

// electron-builder 25 bundles macOS symlinks that require elevated rights on Windows.
const cache = path.join(__dirname, 'node_modules', '.cache', 'electron-builder')
process.env.ELECTRON_BUILDER_CACHE = cache

async function prepareWindowsTools() {
  const tool = 'winCodeSign-2.6.0'
  const directory = path.join(cache, 'winCodeSign', tool)
  if (fs.existsSync(path.join(directory, 'rcedit-x64.exe'))) return

  const archive = directory + '.7z'
  fs.mkdirSync(path.dirname(directory), { recursive: true })
  const mirror = process.env.ELECTRON_BUILDER_BINARIES_MIRROR || 'https://npmmirror.com/mirrors/electron-builder-binaries/'
  execFileSync('curl.exe', ['-fLsS', '--retry', '2', mirror + tool + '/' + tool + '.7z', '-o', archive])
  const digest = createHash('sha256').update(fs.readFileSync(archive)).digest('hex')
  if (digest !== 'cdaec7154dda7cc31f88d886e2489379a0625a737d610b5ae7f62a12f16743a4') {
    throw new Error('Unexpected winCodeSign archive checksum')
  }
  execFileSync(require('7zip-bin').path7za, ['x', '-y', archive, '-o' + directory, '-xr!darwin'])
}

/**
 * @type {import('electron-builder').Configuration}
 */
module.exports = {
  appId: 'com.wingzhang.electron-calendar',
  productName: 'Electron Calendar',
  copyright: 'Copyright © 2026 WingZhang',
  directories: {
    output: 'release',
    buildResources: 'build',
  },
  extraResources: [{ from: 'build/icon.ico', to: 'icon.ico' }],
  files: [
    'dist/**/*',
    'dist-electron/**/*',
  ],
  beforePack: prepareWindowsTools,
  npmRebuild: false,
  win: {
    target: [
      {
        target: 'nsis',
        arch: ['x64'],
      },
    ],
    icon: 'build/icon.ico',
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    installerIcon: 'build/icon.ico',
    uninstallerIcon: 'build/icon.ico',
    installerHeaderIcon: 'build/icon.ico',
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: 'Electron Calendar',
  },
}
