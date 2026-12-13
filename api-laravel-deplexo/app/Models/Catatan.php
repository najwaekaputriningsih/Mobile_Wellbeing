<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Catatan extends Model
{
    // Nama tabel ditetapkan langsung karena menggunakan kata tunggal catatan.
    protected $table = 'catatan';

    // jangan tambahkan $casts untuk 'tanggal' supaya tetap berupa teks "2026-10-17"
    // Mengizinkan kolom berikut diisi melalui create atau update secara massal.
    protected $fillable = ['user_id', 'tanggal', 'mood', 'gelas', 'jam_tidur'];
}
