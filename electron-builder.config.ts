import type { Configuration } from 'electron-builder'

const config: Configuration = {
  appId: 'com.playwrightui.app',
  productName: 'PlaywrightUI',
  copyright: 'Copyright © 2024',
  directories: {
    buildResources: 'resources',
    output: 'dist'
  },
  files: ['out/**'],
  mac: {
    entitlementsInherit: 'build/entitlements.mac.plist',
    extendInfo: {
      NSCameraUsageDescription: 'Application requests access to the device\'s camera.',
      NSMicrophoneUsageDescription:
        'Application requests access to the device\'s microphone.',
      NSDocumentsFolderUsageDescription:
        'Application requests access to the user\'s Documents folder.',
      NSDownloadsFolderUsageDescription:
        'Application requests access to the user\'s Downloads folder.'
    },
    notarize: false,
    target: ['dmg', 'zip']
  },
  win: {
    executableName: 'PlaywrightUI',
    target: ['nsis']
  },
  nsis: {
    artifactName: '${name}-${version}-setup.${ext}',
    shortcutName: '${productName}',
    uninstallDisplayName: '${productName}',
    createDesktopShortcut: 'always'
  },
  linux: {
    target: ['AppImage', 'snap', 'deb'],
    maintainer: 'playwrightui',
    category: 'Utility'
  },
  dmg: {
    artifactName: '${name}-${version}.${ext}'
  }
}

export default config
