<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CatatanController;
use App\Http\Controllers\Api\PrestasiController;
use App\Http\Controllers\Api\ProfilePhotoController;
use App\Http\Controllers\Api\ProfileSectionController;
use App\Http\Controllers\Api\TipController;
use Illuminate\Support\Facades\Route;

// terbuka (tanpa login)
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:6,1');
Route::post('/login', [AuthController::class, 'login']);
Route::get('/tips', [TipController::class, 'index']);
Route::get('/fakta', [TipController::class, 'fakta']);

// wajib login (token Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    // Semua data profil dan prestasi wajib memakai token pengguna yang sedang login.
    Route::get('/profile-sections', [ProfileSectionController::class, 'index']);
    Route::put('/profile-sections', [ProfileSectionController::class, 'update']);
    Route::apiResource('prestasi', PrestasiController::class)
        ->parameters(['prestasi' => 'id'])
        ->except(['show']);

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::delete('/profile', [AuthController::class, 'destroy']);
    Route::get('/profile', [AuthController::class, 'profile']);
    // Foto profil: unggah dari kamera / galeri, atau hapus.
    Route::post('/profile/photo', [ProfilePhotoController::class, 'store']);
    Route::delete('/profile/photo', [ProfilePhotoController::class, 'destroy']);
    // Membuat route index, store, show, update, destroy; parameter logs diberi nama id.
    Route::apiResource('logs', CatatanController::class)->parameters(['logs' => 'id']);
});
