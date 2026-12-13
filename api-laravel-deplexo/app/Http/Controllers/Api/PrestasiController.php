<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Prestasi;
use Illuminate\Http\Request;

class PrestasiController extends Controller
{
    private const KOLOM = ['id', 'nama', 'penyelenggara', 'tahun'];

    private function aturan(): array
    {
        return [
            'nama' => ['required', 'string', 'max:255'],
            'penyelenggara' => ['required', 'string', 'max:255'],
            'tahun' => ['required', 'digits:4'],
        ];
    }

    // hanya data milik user yang sedang login
    private function milik(Request $request, $id): Prestasi
    {
        return Prestasi::where('user_id', $request->user()->id)->findOrFail($id);
    }

    // GET /api/prestasi
    public function index(Request $request)
    {
        return Prestasi::where('user_id', $request->user()->id)
            ->orderByDesc('tahun')
            ->get(self::KOLOM);
    }

    // POST /api/prestasi
    public function store(Request $request)
    {
        $data = $request->validate($this->aturan());
        $prestasi = Prestasi::create($data + ['user_id' => $request->user()->id]);

        return response()->json($prestasi->only(self::KOLOM), 201);
    }

    // PUT /api/prestasi/{id}
    public function update(Request $request, $id)
    {
        $prestasi = $this->milik($request, $id);
        $prestasi->update($request->validate($this->aturan()));

        return response()->json($prestasi->only(self::KOLOM));
    }

    // DELETE /api/prestasi/{id}
    public function destroy(Request $request, $id)
    {
        $this->milik($request, $id)->delete();

        return response()->json(['pesan' => 'Prestasi dihapus']);
    }
}