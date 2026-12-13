<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    // Menerapkan perubahan struktur database ketika php artisan migrate dijalankan.
    public function up(): void
    {
        // Membuat tabel tips beserta kolom-kolom di dalam callback berikut.
        Schema::create('tips', function (Blueprint $table) {
            $table->id();
            $table->string('kategori');
            $table->string('judul');
            $table->text('isi');
            // Menambahkan created_at dan updated_at untuk waktu pembuatan dan perubahan.
            $table->timestamps();
        });
    }

    // Membatalkan perubahan struktur migration ini ketika rollback dijalankan.
    public function down(): void
    {
        Schema::dropIfExists('tips');
    }
};
