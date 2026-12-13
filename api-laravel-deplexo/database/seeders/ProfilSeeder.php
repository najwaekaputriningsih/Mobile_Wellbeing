<?php

namespace Database\Seeders;

use App\Models\Identitas;
use App\Models\Kontak;
use App\Models\Pendidikan;
use App\Models\Pengalaman;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Database\Seeder;

// Jalankan sekali: php artisan db:seed --class=ProfilSeeder
class ProfilSeeder extends Seeder
{
    public function run(): void
    {
        // Memakai akun bawaan; berhenti bila akun belum dibuat.
        $user = User::where('email', 'admin@gmail.com')->first();
        if (! $user) {
            return;
        }
        // Mencegah data dobel kalau seeder terlanjur dijalankan dua kali.
        if (Identitas::where('user_id', $user->id)->exists()) {
            return;
        }
        $id = $user->id;

        $tambah = fn (string $model, array $baris) => collect($baris)
            ->each(fn ($b) => $model::create($b + ['user_id' => $id]));

        $tambah(Identitas::class, [
            ['label' => 'Nama Lengkap', 'nilai' => 'Najwa Eka Putriningsih'],
            ['label' => 'Tempat, Tanggal Lahir', 'nilai' => 'Karanganyar, 29 Juli 2006'],
            ['label' => 'Jenis Kelamin', 'nilai' => 'Perempuan'],
            ['label' => 'Agama', 'nilai' => 'Islam'],
            ['label' => 'Alamat Lengkap', 'nilai' => 'Jl. Tansatrisna, Tohudan, Colomadu, Karanganyar, Jawa Tengah'],
        ]);
        $tambah(Kontak::class, [
            ['jenis' => 'telepon', 'label' => 'No. Telepon / WhatsApp', 'nilai' => '0882-2017-5700'],
            ['jenis' => 'email', 'label' => 'Email', 'nilai' => 'najwaekap042@gmail.com'],
        ]);
        $tambah(Pendidikan::class, [
            ['institusi' => 'Universitas Pignatelli Triputra', 'jurusan' => 'S1 Informatika', 'tahun' => '2024 - sekarang'],
            ['institusi' => 'SMK Negeri 2 Surakarta', 'jurusan' => 'Rekayasa Perangkat Lunak (RPL)', 'tahun' => '2021 - 2024'],
        ]);
        $tambah(Pengalaman::class, [
            ['posisi' => 'PKL / Magang', 'instansi' => 'Internet Marketer Group Solo', 'periode' => '2023', 'deskripsi' => 'Mendukung infrastruktur digital instansi (website, sistem, atau aplikasi) untuk keperluan jualan online'],
            ['posisi' => 'Staff Student PBO', 'instansi' => 'Universitas Pignatelli Triputra', 'periode' => 'September-Oktober 2026', 'deskripsi' => 'Deskripsi singkat tugas dan kontribusi kamu.'],
        ]);
        foreach (['HTML', 'CSS', 'Laravel', 'JavaScript', 'React', 'Ionic', 'MySQL', 'PHP', 'Python'] as $nama) {
            Skill::create(['user_id' => $id, 'nama' => $nama, 'jenis' => 'hard']);
        }
        foreach (['Komunikasi', 'Kerja Tim', 'Manajemen Waktu', 'Problem Solving'] as $nama) {
            Skill::create(['user_id' => $id, 'nama' => $nama, 'jenis' => 'soft']);
        }
    }
}