<?php

use Illuminate\Support\Facades\Route;

// Halaman awal server menampilkan template resources/views/welcome.blade.php.
Route::get('/', function () {
    return view('welcome');
});
