<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Tempat mendaftarkan layanan atau binding ke container; saat ini belum ada tambahan.
     */
    public function register(): void
    {
        //
    }

    /**
     * Tempat menjalankan inisialisasi setelah layanan terdaftar; saat ini masih kosong.
     */
    public function boot(): void
    {
        //
    }
}
