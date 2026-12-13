<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Menerapkan perubahan struktur database ketika php artisan migrate dijalankan.
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Menambah kolom jurusan; nilai awal teks kosong menjaga kompatibilitas pengguna lama.
            $table->string('jurusan')->default('');
        });
    }

    // Membatalkan perubahan struktur migration ini ketika rollback dijalankan.
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('jurusan');
        });
    }
};
