<div align="center">

# MAZKIplay · Nusantara Arena

*Panggil Pusaka. Rebut Nusantara.*

![MOBA Nusantara 3v3](https://readme-typing-svg.demolab.com?font=Orbitron&weight=700&size=20&duration=3000&pause=800&color=E8B24A&center=true&vCenter=true&width=600&lines=MOBA+Nusantara+3v3;Wayang+Legends+Awaken;Built+by+Mazkiplay)

[![CI](https://github.com/jambudio336-hue/mazkiplay-nusantara-arena/actions/workflows/ci.yml/badge.svg)](https://github.com/jambudio336-hue/mazkiplay-nusantara-arena/actions)
![License](https://img.shields.io/badge/license-MIT-e8b24a)

</div>

## Hero

| Hero | Peran | Pusaka | Ilmu |
|---|---|---|---|
| Wiro Sableng | Assassin | Kapak 212 | Aji Naga Geni |
| Gatotkaca | Fighter | Kotang Antakusuma | Otot Kawat Tulang Besi |
| Semar | Support | Kudi | Sabda Aura |
| Petruk | Mage | Kantong Ajaib | Ilmu Lempar |
| Gareng | Tank | Cakil | Perisai Cangkang |
| Arjuna | Marksman | Panah Pasopati | Ambalat |

## Jalankan web

```bash
npm ci
cp .env.example .env
npm run dev
```

Build/typecheck:

```bash
npm run typecheck
npm run build
```

## Build Android

Membutuhkan Node.js 22, JDK 21, dan Android SDK. Build APK debug:

```bash
npm ci
npm run build
npx cap telemetry off
npx cap add android       # pertama kali saja
npx cap sync android
npm run android:icon      # launcher PWA/Android dari iiccoon.png
npm run android:version
cd android
./gradlew assembleDebug
```

Artwork `iiccoon.png` di root menjadi sumber ikon PWA dan launcher Android, termasuk adaptive icon.
Workflow `android-release.yml` membuat APK release. Untuk signing, tambahkan GitHub Actions secrets `ANDROID_KEYSTORE_BASE64`, `KS_PASS`, dan `KEY_ALIAS`. Jangan commit file keystore, password, Supabase service-role key, atau `.env` ke repository.

## Backend online

Fitur online memerlukan project Supabase yang dikonfigurasi melalui `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`, serta migration dan Edge Functions di folder `supabase/` yang telah diterapkan pada project tersebut. Jangan pernah memasukkan service-role key ke aplikasi klien.

Mode solo melawan bot berjalan lokal. Matchmaking jarak jauh memerlukan backend dan akun yang sudah dikonfigurasi. LAN hotspot tanpa internet dan party/invite privat belum tersedia pada versi ini; jangan anggap mode Supabase saat ini sebagai dukungan LAN offline atau party yang sudah lengkap.
