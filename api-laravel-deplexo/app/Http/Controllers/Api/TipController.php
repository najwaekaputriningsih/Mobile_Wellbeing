<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tip;
use Illuminate\Http\Request;

class TipController extends Controller
{
    // GET /api/tips?kategori=Keamanan
    public function index(Request $request)
    {
        // Menyiapkan query Eloquent; data baru diambil ketika get dipanggil.
        $query = Tip::query();

        // Parameter kategori bersifat opsional; nilai Semua tidak menambahkan filter.
        if ($request->filled('kategori') && $request->kategori !== 'Semua') {
            $query->where('kategori', $request->kategori);
        }

        // Mengambil kolom yang diperlukan; koleksi otomatis diserialisasi sebagai JSON.
        return $query->get(['id', 'kategori', 'judul', 'isi']);
    }

    // GET /api/fakta
    public function fakta()
    {
        // Fakta masih berupa array lokal dan tidak dibaca dari tabel database.
        $fakta = [
            'Bug komputer pertama yang tercatat adalah seekor ngengat asli di Harvard Mark II (1947).',
            "Kata 'Wi-Fi' tidak punya kepanjangan resmi. Itu murni nama merek.",
            'Email pertama dikirim tahun 1971 oleh Ray Tomlinson.',
            'JavaScript dibuat hanya dalam 10 hari oleh Brendan Eich pada tahun 1995.',
        ];

        // array_rand memilih satu indeks acak, lalu isinya dikirim sebagai properti fakta.
        return response()->json(['fakta' => $fakta[array_rand($fakta)]]);
    }
}
