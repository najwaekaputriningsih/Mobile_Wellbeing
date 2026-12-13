# Mobile Wellbeing

Aplikasi mobile untuk memantau kesejahteraan diri sehari-hari: mencatat mood, gelas air, dan jam tidur, membaca tips kesehatan, serta mengelola profil dan prestasi.

---

## Daftar Isi

1. [Deskripsi Proyek](#deskripsi-proyek)
2. [Fitur](#fitur)
3. [Struktur Proyek](#struktur-proyek)
4. [Teknologi](#teknologi)
5. [Prasyarat](#prasyarat)
6. [Menjalankan Backend (Lokal)](#menjalankan-backend-lokal)
7. [Menjalankan Frontend (Lokal)](#menjalankan-frontend-lokal)
8. [Konfigurasi Alamat API](#konfigurasi-alamat-api)
9. [Daftar Endpoint API](#daftar-endpoint-api)
10. [Perintah Ionic & Capacitor](#perintah-ionic--capacitor)
11. [Build APK Android](#build-apk-android)
12. [Deploy Backend (Deplexo)](#deploy-backend-deplexo)
13. [Testing](#testing)
14. [Troubleshooting](#troubleshooting)

---

## Deskripsi Proyek

**Mobile Wellbeing** adalah aplikasi mobile untuk membantu pengguna (khususnya mahasiswa) memantau kesejahteraan diri sehari-hari. Pengguna dapat mencatat kondisi harian, yaitu mood, jumlah gelas air yang diminum, dan jam tidur. Catatan itu bisa dilihat kembali, diubah, atau dihapus. Aplikasi ini juga menyediakan tips dan fakta kesehatan, serta halaman profil berisi data diri, jurusan, foto profil, dan daftar prestasi.

Proyek terdiri dari dua bagian yang saling terhubung lewat REST API:

| Bagian | Folder | Peran |
|---|---|---|
| **Frontend** | `myAppMobile/` | Aplikasi Ionic React yang dibungkus Capacitor menjadi aplikasi Android/iOS. Menampilkan UI, mengakses kamera/galeri, dan memanggil API. |
| **Backend** | `api-laravel-deplexo/` | REST API Laravel yang mengelola akun, autentikasi token (Sanctum), catatan harian, tips, profil, prestasi, dan penyimpanan foto. |

### Arsitektur

```
┌────────────────────────┐   HTTPS + Bearer token   ┌──────────────────────────────┐
│  Aplikasi Android/iOS  │ ───────────────────────► │  Laravel API (Deplexo)       │
│  Ionic React +         │ ◄─────────────────────── │  https://mobile-wellbeing.   │
│  Capacitor (APK)       │          JSON            │  de.deplexo.com/api          │
└────────────────────────┘                          └──────────────┬───────────────┘
                                                                   │
                                                    ┌──────────────▼───────────────┐
                                                    │  Volume /data                │
                                                    │  ├─ database.sqlite          │
                                                    │  └─ public/avatars (foto)    │
                                                    └──────────────────────────────┘
```

### Alur Singkat

1. Pengguna **register/login** → backend mengembalikan **token Sanctum**, lalu token disimpan di perangkat.
2. Setiap request ke endpoint yang dilindungi mengirim header `Authorization: Bearer <token>`.
3. **Catatan harian, profil, dan prestasi** disimpan per pengguna di database.
4. **Foto profil** diambil dari kamera/galeri lewat Capacitor Camera, diunggah ke API, lalu disimpan di `/data/public/avatars`.
5. **Tips dan fakta** bisa diakses tanpa login.

### Deployment

| Komponen | Cara deploy |
|---|---|
| Backend API | **Deplexo** (Docker). Lihat [Deploy Backend (Deplexo)](#deploy-backend-deplexo) |
| Aplikasi mobile | Dibuild menjadi **APK** dan diinstal di HP. Lihat [Build APK Android](#build-apk-android) |

---

## Fitur

| Halaman | Fungsi |
|---|---|
| **Login / Register** | Membuat akun dan masuk; token Sanctum disimpan di perangkat |
| **Dashboard** | Mencatat log harian: tanggal, mood, gelas air, jam tidur (CRUD) |
| **Jelajah** | Menampilkan tips dan fakta kesehatan (tanpa login) |
| **Profil** | Data profil & jurusan, bagian profil yang bisa diubah, daftar prestasi (CRUD), foto profil dari kamera/galeri, logout, hapus akun |

Fitur pendukung: banner offline, penanganan tombol *back* Android, toast notifikasi, dialog izin kamera, dan penampil foto.

## Struktur Proyek

```
Mobile-Wellbeing_v3-main/
├── api-laravel-deplexo/        # Backend Laravel API
│   ├── app/Http/Controllers/Api/   # Auth, Catatan, Tip, Prestasi, ProfilePhoto, ProfileSection
│   ├── app/Models/                 # User, Catatan, Tip, Prestasi
│   ├── database/migrations/        # Skema tabel
│   ├── database/seeders/           # Data awal (tips, profil)
│   ├── database/.env.example       # Template environment
│   ├── routes/api.php              # Definisi endpoint
│   ├── Dockerfile                  # Image untuk deployment
│   ├── docker-entrypoint.sh        # migrate + seed + serve saat container start
│   └── deplexo.yaml                # Konfigurasi deploy Deplexo
└── myAppMobile/                # Frontend Ionic React + Capacitor
    ├── src/
    │   ├── api.js                  # Helper fetch + pengaturan URL API & token
    │   ├── pages/                  # Login, Dashboard, Jelajah, Profile
    │   └── components/             # TopBar, BottomBar, Toast, OfflineBanner, dll.
    ├── android/  ios/              # Proyek native Capacitor
    ├── scripts/setup-android.mjs   # Penyesuaian proyek Android setelah sync
    ├── capacitor.config.ts
    └── .env.example
```

## Teknologi

| Bagian | Stack |
|---|---|
| Frontend | React 19, Ionic React 9, Vite 8, React Router 6, Bootstrap 5 + Bootstrap Icons |
| Native | Capacitor 8 (App, Camera, Haptics, Keyboard, Status Bar) |
| Backend | PHP 8.3+, Laravel 13, Laravel Sanctum 4 |
| Database | SQLite (produksi di Deplexo), MySQL (opsional untuk lokal) |
| Hosting API | Deplexo (Docker) |
| Testing | Vitest + Testing Library (unit), Cypress (e2e), PHPUnit (backend) |

## Prasyarat

- Node.js & npm
- Ionic CLI (`npm install -g @ionic/cli`)
- PHP **8.3** atau lebih baru
- Composer
- SQLite atau MySQL
- (Untuk Android) Android Studio + JDK
- (Untuk iOS) macOS + Xcode + CocoaPods

```bash
node -v && npm -v && ionic -v && php -v && composer -V
```

## Menjalankan Backend (Lokal)

```bash
cd api-laravel-deplexo
composer install
```

Buat file `.env`. Template tersedia di `database/.env.example` (versi produksi), jadi untuk lokal ubah `APP_ENV=local`, `APP_DEBUG=true`, `APP_URL=http://localhost:8000`.

```bash
# Linux / macOS
cp database/.env.example .env
# Windows PowerShell
Copy-Item database\.env.example .env

php artisan key:generate
```

**Database — pilih salah satu:**

- **SQLite** (paling mudah):
  ```env
  DB_CONNECTION=sqlite
  DB_DATABASE=/path/absolut/ke/database/database.sqlite
  ```
  Lalu buat file kosongnya: `touch database/database.sqlite` (PowerShell: `New-Item database\database.sqlite`).
- **MySQL**: buat database `mobile_wellbeing`, lalu isi `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`.

Migrasi, seed, dan jalankan server:

```bash
php artisan migrate
php artisan db:seed
php artisan storage:link     # agar foto profil bisa diakses
php artisan serve
```

API berjalan di `http://127.0.0.1:8000/api`. Cek dengan membuka `http://127.0.0.1:8000/api/tips`.

## Menjalankan Frontend (Lokal)

Di terminal baru (backend tetap berjalan):

```bash
cd myAppMobile
npm install
ionic serve        # atau: npm run dev
```

Buka alamat yang ditampilkan terminal.

## Konfigurasi Alamat API

URL API diatur di `myAppMobile/src/api.js` dengan urutan prioritas:

1. `VITE_API_URL` dari file `.env` (jika diisi)
2. Aplikasi native (Capacitor) → `http://10.0.2.2:8000/api` (localhost laptop dari **emulator** Android)
3. Browser → `http://localhost:8000/api`

Contoh `myAppMobile/.env`:

```env
# Kosongkan untuk memakai bawaan di atas
# HP asli di Wi-Fi yang sama dengan laptop:
# VITE_API_URL=http://192.168.1.10:8000/api
# Server Deplexo:
VITE_API_URL=https://mobile-wellbeing.de.deplexo.com/api
```

> ⚠️ Semua variabel `VITE_*` ikut masuk ke bundle aplikasi. Jangan taruh password atau kunci rahasia di sini.
>
> Untuk HP asli via Wi-Fi, jalankan backend dengan `php artisan serve --host=0.0.0.0`.

## Daftar Endpoint API

Base URL: `/api`. Endpoint bertanda 🔒 wajib header `Authorization: Bearer <token>`.

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/register` | Daftar akun (dibatasi 6 request/menit) |
| POST | `/login` | Login, mengembalikan token |
| GET | `/tips` | Daftar tips |
| GET | `/fakta` | Fakta kesehatan |
| GET | `/profile` 🔒 | Data profil pengguna |
| DELETE | `/profile` 🔒 | Hapus akun |
| POST | `/logout` 🔒 | Logout (hapus token) |
| POST | `/profile/photo` 🔒 | Unggah foto profil (multipart) |
| DELETE | `/profile/photo` 🔒 | Hapus foto profil |
| GET | `/profile-sections` 🔒 | Ambil bagian profil |
| PUT | `/profile-sections` 🔒 | Perbarui bagian profil |
| GET / POST | `/prestasi` 🔒 | Daftar / tambah prestasi |
| PUT / DELETE | `/prestasi/{id}` 🔒 | Ubah / hapus prestasi |
| GET / POST | `/logs` 🔒 | Daftar / tambah catatan harian |
| GET / PUT / DELETE | `/logs/{id}` 🔒 | Detail / ubah / hapus catatan |

Lihat semua route: `php artisan route:list --path=api`.

## Perintah Ionic & Capacitor

Semua perintah dijalankan dari folder `myAppMobile`.

### Development

| Perintah | Fungsi |
|---|---|
| `ionic serve` | Jalankan di browser dengan live reload |
| `ionic build` | Build web ke folder `dist/` (sama dengan `npm run build`) |
| `ionic build --prod` | Build mode produksi |

### Platform Native

Folder `android/` dan `ios/` **sudah ada** di proyek, jadi `cap add` hanya perlu dijalankan jika folder tersebut dihapus atau belum ada.

| Perintah | Fungsi |
|---|---|
| `ionic cap add android` | Membuat proyek native Android |
| `ionic cap add ios` | Membuat proyek native iOS (butuh macOS + Xcode) |
| `ionic cap copy` | Menyalin hasil build web (`dist/`) ke proyek native **tanpa** update plugin |
| `ionic cap sync` | `copy` + update plugin/dependensi native (jalankan setelah menambah plugin Capacitor) |
| `ionic cap sync android` | Sync khusus Android |
| `ionic cap open android` | Buka proyek di Android Studio |
| `ionic cap open ios` | Buka proyek di Xcode |
| `ionic cap run android` | Build, sync, lalu jalankan di emulator/HP |
| `ionic cap run android -l --external` | Jalankan di HP dengan live reload (HP & laptop satu Wi-Fi) |
| `ionic cap run ios` | Jalankan di simulator/iPhone |

### Alur Kerja Umum

```bash
# Setelah mengubah kode frontend
ionic build
ionic cap copy            # cukup copy jika tidak ada plugin baru

# Setelah menambah/mengubah plugin Capacitor
npm install @capacitor/<plugin>
ionic build
ionic cap sync

# Buka & build di IDE native
ionic cap open android    # atau: ionic cap open ios
```

> Untuk Android, proyek ini punya script `scripts/setup-android.mjs` yang menyesuaikan proyek Android setelah sync. Jadi lebih aman memakai `npm run android:build` (build + `cap sync android` + setup) dibanding `ionic cap sync android` saja.

## Build APK Android

```bash
cd myAppMobile
# 1. Arahkan ke API Deplexo untuk build produksi
echo VITE_API_URL=https://mobile-wellbeing.de.deplexo.com/api > .env.production.local

# 2. Build web, sync ke Android, dan terapkan setup Android
npm run android:build

# 3. Build APK debug
cd android
./gradlew assembleDebug        # Windows: .\gradlew.bat assembleDebug
```

Hasil: `myAppMobile/android/app/build/outputs/apk/debug/app-debug.apk`.

Script lain yang tersedia:

| Script | Fungsi |
|---|---|
| `npm run android:open` | Buka proyek di Android Studio |
| `npm run android:run` | Build lalu jalankan di emulator/perangkat |
| `npm run android:setup` | Jalankan ulang penyesuaian proyek Android |

Untuk rilis (Play Store), gunakan **Build → Generate Signed Bundle / APK** di Android Studio dengan keystore sendiri. Setiap perubahan URL API atau tampilan memerlukan build dan instal ulang APK.

> `localhost` di HP menunjuk ke HP itu sendiri, dan `10.0.2.2` hanya berlaku di emulator. APK untuk HP asli harus memakai server yang bisa diakses dari internet (atau IP laptop di jaringan yang sama).

## Deploy Backend (Deplexo)

Backend di-deploy ke **Deplexo** dari folder `api-laravel-deplexo`.

API produksi: `https://mobile-wellbeing.de.deplexo.com/api`

### Cara Kerja

- `deplexo.yaml` → tipe `web`, build memakai `Dockerfile`, port `8000`
- `Dockerfile` → image `php:8.3-cli`, `composer install --no-dev`, lalu `storage/app/public` dan `public/storage` di-symlink ke `/data/public`
- `docker-entrypoint.sh` dijalankan setiap container start:
  1. membuat `/data/public/avatars` dan `/data/database.sqlite`
  2. `php artisan migrate --force`
  3. `php artisan db:seed --force`
  4. `php artisan serve --host=0.0.0.0 --port=$PORT`

> Volume **`/data` wajib persisten**. Database SQLite dan foto profil disimpan di sana; kalau tidak persisten, data hilang setiap redeploy.

### Environment Variable di Deplexo

```env
APP_NAME="Mobile Wellbeing"
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:...            # buat sekali: php artisan key:generate --show (jangan diganti saat update)
APP_URL=https://mobile-wellbeing.de.deplexo.com
DB_CONNECTION=sqlite
DB_DATABASE=/data/database.sqlite
FILESYSTEM_DISK=public
LOG_LEVEL=error
```

### Langkah Deploy / Update

1. Push perubahan backend ke repo yang terhubung dengan Deplexo (atau trigger redeploy dari dashboard Deplexo).
2. Tunggu build selesai; migrasi dan seeder berjalan otomatis saat container start.
3. Cek `https://mobile-wellbeing.de.deplexo.com/api/tips` → harus mengembalikan JSON.
4. Kalau ada perubahan di frontend, build ulang APK (lihat [Build APK Android](#build-apk-android)).

### Uji Image Secara Lokal (Opsional)

```bash
cd api-laravel-deplexo
docker build -t mobile-wellbeing-api .
docker run -p 8000:8000 -v mw-data:/data -e APP_KEY=base64:... mobile-wellbeing-api
```

## Testing

```bash
# Frontend
cd myAppMobile
npm run test.unit     # Vitest
npm run test.e2e      # Cypress
npm run lint

# Backend
cd api-laravel-deplexo
php artisan test
```

## Troubleshooting

| Masalah | Solusi |
|---|---|
| Aplikasi di HP tidak bisa login / *network error* | Cek `VITE_API_URL`, pastikan bisa dibuka dari browser HP, lalu build ulang APK |
| Error CORS | Izinkan origin `https://localhost` (WebView Capacitor) dan header `Authorization`, `Content-Type` |
| Request ke API `http://` diblokir di Android | `allowMixedContent: true` sudah aktif di `capacitor.config.ts`; untuk produksi tetap gunakan HTTPS |
| Foto profil tidak muncul | Jalankan `php artisan storage:link` dan pastikan `APP_URL` benar |
| Data hilang setelah redeploy | Volume `/data` di Deplexo belum persisten |
| Semua token tiba-tiba tidak valid / error decrypt | `APP_KEY` berubah — set `APP_KEY` tetap di env Deplexo |
| `401 Unauthenticated` | Token kedaluwarsa/terhapus — logout lalu login ulang |

---

Referensi: [Ionic CLI](https://ionicframework.com/docs/cli) · [Capacitor](https://capacitorjs.com/docs) · [Vite Env Variables](https://vite.dev/guide/env-and-mode)
