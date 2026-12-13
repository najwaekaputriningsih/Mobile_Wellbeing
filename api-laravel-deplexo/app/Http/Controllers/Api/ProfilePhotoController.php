<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

// Mengelola foto profil pengguna yang sedang login (hasil kamera atau pilih file dari aplikasi).
class ProfilePhotoController extends Controller
{
    // POST /api/profile/photo  (multipart/form-data, field: foto)
    public function store(Request $request): JsonResponse
    {
        // Hanya gambar umum, maksimal 4 MB; aplikasi sudah mengecilkan gambar sebelum dikirim.
        $request->validate([
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
        ], [
            'foto.required' => 'Pilih atau ambil foto terlebih dahulu.',
            'foto.image' => 'File harus berupa gambar.',
            'foto.mimes' => 'Format foto harus JPG, PNG, atau WebP.',
            'foto.max' => 'Ukuran foto maksimal 4 MB.',
        ]);

        $user = $request->user();

        $oldPhoto = $user->foto;
        $path = $request->file('foto')->store('avatars', 'public');
        abort_unless($path, 500, 'Foto gagal disimpan. Silakan coba lagi.');
        try {
            $user->foto = $path;
            $user->save();
        } catch (\Throwable $exception) {
            Storage::disk('public')->delete($path);
            throw $exception;
        }
        if ($oldPhoto) {
            Storage::disk('public')->delete($oldPhoto);
        }

        return response()->json(['foto' => $user->foto_url]);
    }

    // DELETE /api/profile/photo
    public function destroy(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->foto) {
            Storage::disk('public')->delete($user->foto);
            $user->foto = null;
            $user->save();
        }

        return response()->json(['foto' => null]);
    }
}
