## [0.2.1] - 2026-11-29
### Changed
- Mengganti ikon PWA, splash runtime, dan launcher Android dengan artwork orisinal `iiccoon.png` dari root repository.
- Membuat ikon Android untuk seluruh density serta adaptive icon pada clean build lokal dan GitHub Actions.
- Tidak mengubah fitur gameplay, akun, matchmaking, atau backend dibanding v0.2.0.

## [0.2.0] - 2026-11-29
### Fixed
- Menambahkan dependency plugin Capacitor SplashScreen yang sebelumnya hilang sehingga clean build dapat berhasil.
- Memperbaiki TypeScript errors, ID sesi yang kompatibel dengan Android WebView, dan fallback menu saat backend offline.
- Menambahkan ikon runtime yang valid, lockfile, pembuatan platform Android bersih, serta metadata versi Android 0.2.0.
- Mengamankan settlement match dengan autentikasi dan verifikasi roster pemain.
### Build
- Memperbarui Capacitor ke 8.6.3 dan Vite ke 8.4.0; audit npm menghasilkan 0 vulnerability.
- APK release ditandatangani dan diverifikasi menggunakan keystore rilis baru.
### Known limitations
- Solo vs bot berjalan offline. Matchmaking jarak jauh membutuhkan Supabase yang sudah dikonfigurasi dan backend yang di-deploy.
- LAN hotspot tanpa internet, party/invite privat, dan server-authoritative anti-cheat belum tersedia.

### Added
- Antre mabar 3v3 via queue + Edge Function, presence & sinkron posisi realtime
- Shop hero server-side, gacha pity 40, daily claim
- Leaderboard MMR, service worker offline
- Ikon aplikasi, signing release, ProGuard
### Security
- rate limit per aksi, harga divalidasi server, grant hero atomik
