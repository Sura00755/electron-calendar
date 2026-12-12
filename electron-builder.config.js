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
  files: [
    'dist/**/*',
    'dist-electron/**/*',
  ],
  extraResources: [
    {
      from: 'node_modules/better-sqlite3/build/Release/',
      to: 'better-sqlite3/build/Release/',
      filter: ['*.node'],
    },
  ],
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
