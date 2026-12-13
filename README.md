"# Mobile_Wellbeing_v2" 
# Mobile Wellbeing

## Publish API untuk APK di HP

APK membawa frontend; backend Laravel dan database harus berjalan di server yang dapat diakses internet. `localhost` menunjuk perangkat sendiri dan `10.0.2.2` hanya untuk emulator Android.

1. Upload folder `api-laravel` ke hosting/VPS yang mendukung PHP 8.3+, Composer, dan database. Pasang domain/subdomain dengan HTTPS. Arahkan document root domain ke folder `api-laravel/public`, jangan ke root proyek.
2. Di server, buat `.env` dari `.env.example`, atur `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://api.domain-anda.com`, serta kredensial database server. Simpan `.env` hanya di server, jangan di APK. Pastikan `storage` dan `bootstrap/cache` dapat ditulis oleh proses PHP.
3. Dari folder backend di server, jalankan:

   ```bash
   composer install --no-dev --optimize-autoloader
   php artisan key:generate --force
   php artisan migrate --force
   php artisan storage:link
   php artisan optimize
   ```

   `key:generate` hanya untuk instalasi baru tanpa APP_KEY. Pertahankan APP_KEY saat memperbarui deployment. Gunakan web server hosting (Apache/Nginx + PHP), bukan `artisan serve`, untuk menjalankan API publik. Jika memakai SQLite, database harus berada di penyimpanan persisten.

4. Buka `https://api.domain-anda.com/api/tips` dan pastikan respons JSON. Jika browser/WebView menampilkan CORS error, izinkan origin aplikasi `https://localhost` serta header `Authorization` dan `Content-Type` pada konfigurasi CORS backend. API ini menggunakan Bearer token.
5. Buat file `myAppMobile/.env.production.local` berisi URL server sebenarnya (domain di bawah hanya contoh):

   ```env
   VITE_API_URL=https://api.domain-anda.com/api
   ```

   Variabel `VITE_*` masuk ke bundle APK. Jangan isi password database atau kunci rahasia di dalamnya.

6. Dari folder `myAppMobile`, build dan sinkronkan, kemudian buat APK:

   ```powershell
   npm run android:build
   cd android
   .\gradlew.bat assembleDebug
   ```

   APK uji coba tersedia di `myAppMobile/android/app/build/outputs/apk/debug/app-debug.apk`. Untuk distribusi rilis, gunakan Generate Signed Bundle / APK di Android Studio dengan keystore sendiri. Nama file boleh diubah menjadi `appbuild.apk` setelah build.

7. Instal APK baru dan uji register/login menggunakan internet seluler. Perubahan URL API maupun tampilan memerlukan build dan instal ulang APK.

Referensi: [Deployment Laravel](https://laravel.com/framework/docs/13.x/deployment) dan [environment Vite](https://vite.dev/guide/env-and-mode).

## Deskripsi Proyek

Mobile Wellbeing merupakan aplikasi mobile berbasis Ionic React sebagai frontend dan Laravel sebagai backend API. Aplikasi ini menggunakan REST API untuk menghubungkan frontend dengan database.

## Teknologi yang Digunakan

- Ionic React
- React dan Vite
- Laravel 13
- Laravel Sanctum
- SQLite atau MySQL

## Persiapan

Pastikan perangkat sudah menginstal:

- Node.js dan npm
- Ionic CLI
- PHP 8.3 atau lebih baru
- Composer
- Database SQLite atau MySQL

Periksa instalasi melalui terminal:

```bash
node -v
npm -v
ionic -v
php -v
composer -V
```

## 1. Menjalankan Backend Laravel API

Buka terminal dan masuk ke folder backend:

```bash
cd api-laravel
```

Instal dependensi Laravel:

```bash
composer install
```

Siapkan file environment `.env` berdasarkan `.env.example`. Jika file `.env` belum tersedia, jalankan perintah berikut di PowerShell:

```powershell
Copy-Item .env.example .env
```

Buat application key:

```bash
php artisan key:generate
```

### Konfigurasi Database

Sesuaikan konfigurasi database pada file `.env`.

Jika menggunakan SQLite, pastikan database tersedia di `database/database.sqlite` dan konfigurasi berikut digunakan:

```env
DB_CONNECTION=sqlite
```

Jika menggunakan MySQL, buat database terlebih dahulu melalui phpMyAdmin, lalu sesuaikan konfigurasi koneksi database di file `.env`.

Jalankan migration:

```bash
php artisan migrate
```

Untuk mengisi data awal aplikasi, jalankan seeder jika diperlukan:

```bash
php artisan db:seed
```

Jalankan server Laravel:

```bash
php artisan serve
```

Secara default, backend dapat diakses melalui:

`http://127.0.0.1:8000`

Untuk melihat daftar endpoint API:

```bash
php artisan route:list
```

## 2. Menjalankan Frontend Ionic React

Buka terminal baru agar server Laravel tetap berjalan.

Masuk ke folder frontend:

```bash
cd myAppMobile
```

Instal dependensi:

```bash
npm install
```

Jalankan aplikasi Ionic:

```bash
ionic serve
```

Jika berhasil, buka alamat lokal yang ditampilkan di terminal. Alamat frontend mengikuti port yang digunakan oleh server pengembangan.

## 3. Konfigurasi Koneksi API

Frontend menggunakan file berikut untuk mengatur alamat backend:

`myAppMobile/src/api.js`

Pastikan URL API mengarah ke server Laravel yang sedang berjalan. Contoh:

```javascript
const API_URL = 'http://localhost:8000/api';
```

Jika alamat atau port Laravel berubah, sesuaikan URL tersebut.

## 4. Menjalankan Aplikasi

Jalankan kedua server menggunakan terminal terpisah.

**Terminal 1 — Backend Laravel**

```bash
cd api-laravel
php artisan serve
```

**Terminal 2 — Frontend Ionic**

```bash
cd myAppMobile
ionic serve
```

Setelah kedua server aktif, buka alamat frontend yang ditampilkan di terminal. Pastikan backend tetap berjalan agar aplikasi dapat mengakses API.

## 5. Troubleshooting

### Laravel gagal terhubung ke database

- Pastikan konfigurasi database pada `.env` sudah benar.
- Pastikan database tersedia dan dapat diakses.
- Jalankan `php artisan migrate` untuk membuat tabel yang diperlukan.

### Ionic tidak dapat mengakses API

- Pastikan Laravel sudah berjalan.
- Periksa URL API pada `src/api.js`.
- Periksa error melalui Developer Tools pada browser.

### Endpoint API tidak ditemukan

Jalankan perintah berikut di folder backend:

```bash
php artisan route:list
```

Pastikan endpoint yang dipanggil frontend sesuai dengan route Laravel.

### Error CORS

Periksa konfigurasi CORS Laravel dan pastikan origin frontend diizinkan untuk mengakses API.

## 6. Menghentikan Server

Untuk menghentikan server Laravel atau Ionic, tekan `Ctrl + C` pada terminal yang menjalankan server.

---

Dokumentasi ini digunakan sebagai panduan instalasi dan menjalankan aplikasi Mobile Wellbeing di lingkungan pengembangan lokal.

---

# Pembaruan: Deploy Android, Foto Profil, dan Skill Meter

## A. Fitur baru

| Fitur | Keterangan |
|---|---|
| Foto profil | Di halaman **Profil**, tekan ikon kamera pada avatar → **Ambil foto** (kamera) atau **Pilih file** (galeri). Foto dikecilkan lalu diunggah ke `POST /api/profile/photo`. Bisa juga dihapus. |
| Skill Meter | Halaman **Jelajah** kini membaca **Hard Skill** dari Profil (`GET /api/profile-sections`). Setiap Hard Skill punya **level 0–100%** yang diatur lewat slider di form Tambah/Edit skill. |
| Tips & fakta | Halaman Jelajah mengambil data dari API (`GET /api/tips`, `GET /api/fakta`), dengan data cadangan saat offline. |
| Banner offline | Muncul otomatis saat koneksi putus (memanfaatkan izin `ACCESS_NETWORK_STATE`). |
| UI/UX | Warna tetap sama. Header, tab bar (tetap 3 menu), kartu, form login, dashboard, dan jelajah dirapikan. |

## B. Update backend (wajib sekali setelah menarik perubahan)

```bash
cd api-laravel
php artisan migrate          # menambah kolom users.foto
php artisan storage:link     # agar foto di storage/app/public bisa dibuka lewat /storage/...
php artisan serve --host=0.0.0.0 --port=8000
```

`--host=0.0.0.0` diperlukan agar emulator/HP dapat menjangkau server di laptop.

## C. Deploy ke Android (Capacitor)

Prasyarat: Node.js (versi yang diminta Capacitor 8), **Android Studio** (SDK + emulator), JDK 17+.

```bash
cd myAppMobile
npm install
ionic cap add android        # membuat folder android/  (sekali saja)
npm run android:build        # build web -> cap sync -> pasang izin, <uses-feature>, dan ikon
npm run android:open         # buka di Android Studio, lalu tekan Run
# atau langsung ke emulator/HP yang tersambung:
npm run android:run
```

`npm run android:build` menjalankan `scripts/setup-android.mjs`, yang otomatis:

1. menambahkan ke `AndroidManifest.xml`:
   - `INTERNET` dan `ACCESS_NETWORK_STATE` (koneksi jaringan)
   - `ACCESS_BACKGROUND_LOCATION` (+ `ACCESS_FINE_LOCATION` dan `ACCESS_COARSE_LOCATION` sebagai prasyaratnya)
   - `CAMERA` (foto profil)
   - `<uses-feature>` untuk camera, location, gps, dan wifi (`required="false"` agar tetap bisa dipasang di perangkat tanpa fitur tersebut)
   - `android:usesCleartextTraffic="true"` agar API `http://` lokal bisa diakses
2. menyalin ikon aplikasi dari `resources/android/res` ke `android/app/src/main/res`.

Skrip aman dijalankan berulang kali. Hasil APK debug ada di `android/app/build/outputs/apk/debug/`.

### Alamat API di Android

| Dijalankan di | `VITE_API_URL` |
|---|---|
| Browser (`ionic serve`) | kosong (otomatis `http://localhost:8000/api`) |
| Emulator Android | kosong (otomatis `http://10.0.2.2:8000/api`) |
| HP asli (satu Wi-Fi dengan laptop) | `VITE_API_URL=http://IP-LAPTOP:8000/api` di file `.env` (salin dari `.env.example`), lalu build ulang |

### Ikon aplikasi

Ikon sudah dibuat di `resources/` (ikon sumber `icon-1024.png`, versi Play Store `playstore-512.png`, dan folder `android/res/mipmap-*` lengkap dengan adaptive icon). Jika ingin ikon dari [easyappicon.com](https://easyappicon.com/), unggah `resources/icon-1024.png` (atau gambar sendiri), unduh hasilnya, lalu timpa isi `resources/android/res` dan jalankan `npm run android:setup`.

### Catatan izin lokasi latar belakang

`ACCESS_BACKGROUND_LOCATION` hanya dideklarasikan di manifest sesuai ketentuan tugas; aplikasi belum membaca lokasi. Jika kelak dipakai, Android 10+ meminta izin lokasi biasa dulu, baru izin latar belakang (Android 11+ lewat pengaturan sistem). Untuk rilis di Google Play, penggunaan izin ini harus dijelaskan di Play Console.

## D. Daftar endpoint baru/berubah

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/profile/photo` | Unggah foto profil (multipart, field `foto`, maks 4 MB) |
| DELETE | `/api/profile/photo` | Hapus foto profil |
| GET | `/api/profile` | Kini menyertakan `foto` |
| POST | `/api/login` | Kini menyertakan `foto` |
| PUT | `/api/profile-sections` | Skill menerima `level` (0–100, opsional, untuk Hard Skill) |

