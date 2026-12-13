<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tip extends Model
{
    // Eloquent memakai tabel tips; hanya kolom berikut yang dapat diisi secara massal.
    protected $fillable = ['kategori', 'judul', 'isi'];
}
