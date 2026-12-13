<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Menerapkan perubahan struktur database ketika php artisan migrate dijalankan.
    public function up(): void
    {
        // Membuat tabel catatan beserta kolom-kolom di dalam callback berikut.
        Schema::create('catatan', function (Blueprint $table) {
            $table->id();
            // Menghubungkan catatan ke users; catatan ikut terhapus jika pengguna dihapus.
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('tanggal');
            $table->unsignedTinyInteger('mood');
            $table->unsignedTinyInteger('gelas');
            $table->unsignedTinyInteger('jam_tidur');
            // Menambahkan created_at dan updated_at untuk waktu pembuatan dan perubahan.
            $table->timestamps();
        });
    }

    // Membatalkan perubahan struktur migration ini ketika rollback dijalankan.
    public function down(): void
    {
        Schema::dropIfExists('catatan');
    }
};
