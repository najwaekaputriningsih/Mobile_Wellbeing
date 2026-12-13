<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Simpan daftar profil sebagai JSON; nullable mempertahankan akun lama tanpa mengubah datanya.
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->json('profile_sections')->nullable();
        });
    }

    // Rollback hanya membuang kolom baru, tanpa menghapus tabel atau akun pengguna.
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('profile_sections');
        });
    }
};
