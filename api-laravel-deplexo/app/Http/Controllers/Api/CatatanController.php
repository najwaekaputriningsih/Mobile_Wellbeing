<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Catatan;
use Illuminate\Http\Request;

class CatatanController extends Controller
{
    // Daftar kolom yang boleh dikirim ke aplikasi, tanpa user_id dan timestamps.
    private const KOLOM = ['id', 'tanggal', 'mood', 'gelas', 'jam_tidur'];

    // Validasi tanggal YYYY-MM-DD, indeks mood 0-4, gelas 0-8, dan jam tidur 0-24.
    // Rentang jam tidur API lebih luas daripada slider Dashboard yang memakai 3-12.
    private function aturan(): array
    {
        return [
            'tanggal' => ['required', 'date_format:Y-m-d'],
            'mood' => ['required', 'integer', 'between:0,4'],
            'gelas' => ['required', 'integer', 'between:0,8'],
            'jam_tidur' => ['required', 'integer', 'between:0,24'],
        ];
    }

    // hanya catatan milik pengguna yang sedang login
    private function milik(Request $request, $id): Catatan
    {
        // Batasi pencarian pada pemilik; ID tidak ditemukan atau bukan miliknya menghasilkan HTTP 404.
        return Catatan::where('user_id', $request->user()->id)->findOrFail($id);
    }

    // GET /api/logs
    public function index(Request $request)
    {
        // Ambil catatan pengguna saat ini, urutkan tanggal terbaru, lalu pilih kolom respons.
        return Catatan::where('user_id', $request->user()->id)
            ->orderByDesc('tanggal')
            ->get(self::KOLOM);
    }

    // POST /api/logs
    public function store(Request $request)
    {
        // Validasi yang gagal menghentikan penyimpanan dan menghasilkan HTTP 422 pada API.
        $data = $request->validate($this->aturan());
        // user_id diambil dari sesi autentikasi agar pemilik tidak dapat ditentukan oleh input klien.
        $catatan = Catatan::create($data + ['user_id' => $request->user()->id]);

        // HTTP 201 menandakan catatan baru berhasil dibuat.
        return response()->json($catatan->only(self::KOLOM), 201);
    }

    // GET /api/logs/{id}
    public function show(Request $request, $id)
    {
        return response()->json($this->milik($request, $id)->only(self::KOLOM));
    }

    // PUT /api/logs/{id}
    public function update(Request $request, $id)
    {
        $catatan = $this->milik($request, $id);
        // Semua field wajib lolos validasi sebelum data milik pengguna diperbarui.
        $catatan->update($request->validate($this->aturan()));

        return response()->json($catatan->only(self::KOLOM));
    }

    // DELETE /api/logs/{id}
    public function destroy(Request $request, $id)
    {
        // Periksa kepemilikan terlebih dahulu sebelum menghapus catatan secara permanen.
        $this->milik($request, $id)->delete();

        return response()->json(['pesan' => 'Catatan dihapus']);
    }
}
