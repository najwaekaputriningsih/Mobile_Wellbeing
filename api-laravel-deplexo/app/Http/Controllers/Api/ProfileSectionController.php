<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// Mengelola dokumen profil pengguna yang dikenali melalui token Sanctum.
class ProfileSectionController extends Controller
{
    // Mengembalikan null untuk akun yang belum pernah menyimpan bagian profilnya.
    public function index(Request $request): JsonResponse
    {
        return response()->json(['sections' => $request->user()->profile_sections]);
    }

    // Tambah, edit, dan hapus pada aplikasi mengirimkan susunan daftar terbaru ke endpoint ini.
    public function update(Request $request): JsonResponse
    {
        // Hanya izinkan lima bagian dan kolom yang dikenal; prestasi memiliki endpoint tersendiri.
        $rules = ['sections' => ['required', 'array:identitas,kontak,pendidikan,pengalaman,skills']];
        $fields = [
            'identitas' => ['label', 'value'],
            'kontak' => ['label', 'value'],
            'pendidikan' => ['institusi', 'jurusan', 'tahun'],
            'pengalaman' => ['posisi', 'instansi', 'periode', 'deskripsi'],
            'skills' => ['nama', 'jenis', 'level'],
        ];

        // present mengizinkan daftar kosong agar pengguna dapat menghapus seluruh isi suatu bagian.
        foreach ($fields as $section => $columns) {
            $rules["sections.$section"] = ['present', 'array', 'list', 'max:100'];
            $rules["sections.$section.*"] = ['required', 'array:'.implode(',', $columns)];
            foreach ($columns as $column) {
                // level (0-100) hanya untuk Hard Skill dan dibuat opsional agar Soft Skill tidak perlu mengisinya.
                if ($column === 'level') {
                    continue;
                }
                $rules["sections.$section.*.$column"] = ['required', 'string', 'max:'.($column === 'deskripsi' ? '2000' : '255')];
            }
        }
        $rules['sections.skills.*.jenis'] = ['required', 'in:Hard Skill,Soft Skill'];
        $rules['sections.skills.*.level'] = ['nullable', 'integer', 'between:0,100'];
        $data = $request->validate($rules);

        // Pemilik diambil dari token, bukan user_id kiriman klien, sehingga akun lain tidak ikut berubah.
        $user = $request->user();
        $user->profile_sections = $data['sections'];
        $user->save();

        return response()->json(['sections' => $user->profile_sections]);
    }
}
