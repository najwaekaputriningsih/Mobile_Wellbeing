# Mobile Wellbeing

Aplikasi mobile untuk mencatat kesejahteraan harian (mood, jumlah gelas air, jam tidur), membaca tips & fakta kesehatan, serta mengelola profil dan prestasi pengguna.

- **Frontend:** Ionic React + Vite, dibungkus menjadi aplikasi Android/iOS dengan Capacitor
- **Backend:** Laravel 13 (REST API) + Laravel Sanctum (Bearer token), di-deploy ke Deplexo
- **Database:** SQLite atau MySQL

---

## Daftar Isi

1. [Fitur](#fitur)
2. [Struktur Proyek](#struktur-proyek)
3. [Teknologi](#teknologi)
4. [Prasyarat](#prasyarat)
5. [Menjalankan Backend (Lokal)](#menjalankan-backend-lokal)
6. [Menjalankan Frontend (Lokal)](#menjalankan-frontend-lokal)
7. [Konfigurasi Alamat API](#konfigurasi-alamat-api)
8. [Daftar Endpoint API](#daftar-endpoint-api)
9. [Perintah Ionic & Capacitor](#perintah-ionic--capacitor)
10. [Build APK Android](#build-apk-android)
11. [Deploy Backend (Deplexo)](#deploy-backend-deplexo)
12. [Testing](#testing)
13. [Troubleshooting](#troubleshooting)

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
npm run dev        # atau: ionic serve
```

Buka alamat yang ditampilkan terminal (biasanya `http://localhost:5173`).

## Konfigurasi Alamat API

URL API diatur di `myAppMobile/src/api.js` dengan urutan prioritas:

1. `VITE_API_URL` dari file `.env` (jika diisi)
2. Aplikasi native (Capacitor) → `http://10.0.2.2:8000/api` (localhost laptop dari **emulator** Android)
3. Browser → `http://localhost:8000/api`

Contoh `myAppMobile/.env`:

```env
# Kosongkan untuk memakai bawaan di atas
# HP
