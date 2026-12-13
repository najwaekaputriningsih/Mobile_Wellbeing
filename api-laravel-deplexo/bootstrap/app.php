<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

// Menyiapkan aplikasi Laravel dengan direktori proyek sebagai basePath.
return Application::configure(basePath: dirname(__DIR__))
    // Menghubungkan file route web, API, perintah terminal, dan endpoint kesehatan /up.
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');
        // Tempat menambahkan middleware khusus; saat ini memakai perilaku bawaan.
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Error pada path api/* atau permintaan JSON dikirim sebagai JSON, bukan halaman HTML.
        $exceptions->shouldRenderJsonWhen(
            fn(Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
