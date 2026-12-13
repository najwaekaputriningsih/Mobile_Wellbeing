<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    // Menerapkan perubahan struktur database ketika php artisan migrate dijalankan.
    public function up(): void
    {
        // Membuat tabel personal_access_tokens beserta kolom-kolom di dalam callback berikut.
        Schema::create('personal_access_tokens', function (Blueprint $table) {
            $table->id();
            $table->morphs('tokenable');
            $table->text('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            // Menambahkan created_at dan updated_at untuk waktu pembuatan dan perubahan.
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    // Membatalkan perubahan struktur migration ini ketika rollback dijalankan.
    public function down(): void
    {
        Schema::dropIfExists('personal_access_tokens');
    }
};
