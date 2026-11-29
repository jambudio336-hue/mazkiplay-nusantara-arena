# Changelog

## [0.2.1] - 2026-11-29
### Added
- Native Android splash integration and in-game loading screen with progress bar and rotating tips.
- Mazkiplay Studio branding and version label on the loading screen.
- Landscape-first Android build pipeline and installable debug APK artifact.
- Responsive 16:9 Phaser viewport with FIT scaling to prevent UI clipping.
### Fixed
- Added the Capacitor Splash Screen dependency used by the boot scene.
- CI no longer assumes a package-lock file exists.
- Netlify permissions policy now permits same-origin microphone access for future voice messaging.
### Notes
- Android release signing remains disabled until a production keystore is created and configured.
- Portrait key art is optional at build time; the app icon is used as a temporary fallback until docs/art/keyart.png is added.
