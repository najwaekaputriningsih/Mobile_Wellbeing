<?php

namespace Database\Seeders;

use App\Models\Tip;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Akun bawaan hanya untuk pengembangan lokal; jangan dibuat di server publik.
        if (! app()->isProduction() && ! User::where('email', 'admin@gmail.com')->exists()) {
            $user = new User;
            $user->name = 'Najwa Eka Putriningsih';
            $user->email = 'admin@gmail.com';
            // Password disimpan sebagai hash, bukan teks aslinya.
            $user->password = Hash::make('123456');
            $user->jurusan = 'S1 Informatika';
            // Menyimpan akun baru; menjalankan seeder berulang dapat berbenturan dengan email unik.
            $user->save();
        }

        // Menambahkan beberapa tips sekaligus sebagai isi awal tabel tips.
        if (Tip::count() === 0) {
            Tip::insert([
                ['kategori' => 'Mobile', 'judul' => 'Area aman layar', 'isi' => 'Pakai env(safe-area-inset-*) agar konten tidak tertutup notch.'],
                ['kategori' => 'Mobile', 'judul' => 'Ukuran tombol', 'isi' => 'Buat area sentuh minimal 44 px supaya mudah ditekan jempol.'],
                ['kategori' => 'Web', 'judul' => 'Pecah jadi komponen', 'isi' => 'Komponen kecil yang dipakai ulang membuat kode lebih rapi.'],
                ['kategori' => 'Web', 'judul' => 'Muat seperlunya', 'isi' => 'Gunakan lazy loading untuk gambar dan halaman yang jarang dibuka.'],
                ['kategori' => 'Keamanan', 'judul' => 'Jangan simpan password asli', 'isi' => 'Simpan hash-nya di backend, bukan teks biasa.'],
                ['kategori' => 'Keamanan', 'judul' => 'Validasi di server', 'isi' => 'Validasi di aplikasi hanya kenyamanan. Pemeriksaan sebenarnya di server.'],
                ['kategori' => 'Desain', 'judul' => 'Batasi warna', 'isi' => 'Cukup 3 warna utama dan 2 jenis font agar konsisten.'],
                ['kategori' => 'Desain', 'judul' => 'Beri ruang napas', 'isi' => 'Jarak antar elemen yang lega membuat layar kecil tidak penuh.'],
            ]);
        }
    }
}
