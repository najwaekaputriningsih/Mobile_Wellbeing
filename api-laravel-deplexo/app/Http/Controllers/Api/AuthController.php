<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);
        $user = DB::transaction(function () use ($data) {
            $user = User::create($data);
            $user->profile_sections = array_fill_keys(['identitas', 'kontak', 'pendidikan', 'pengalaman', 'skills'], []);
            $user->save();

            return $user;
        });

        return response()->json(['token' => $user->createToken('app')->plainTextToken, 'nama' => $user->name, 'foto' => null], 201);
    }

    public function destroy(Request $request): JsonResponse
    {
        $data = $request->validate(['password' => ['required', 'string']]);
        $user = $request->user();
        if (! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages(['password' => 'Password tidak sesuai.']);
        }
        $photo = $user->foto;
        DB::transaction(function () use ($user) {
            $user->tokens()->delete();
            $user->delete();
        });
        if ($photo) {
            Storage::disk('public')->delete($photo);
        }

        return response()->json(['pesan' => 'Akun dan profil berhasil dihapus.']);
    }

    // POST /api/login
    public function login(Request $request)
    {
        // Mencari pengguna berdasarkan email; first mengembalikan null jika tidak ditemukan.
        $user = User::where('email', (string) $request->input('email'))->first();

        // Hash::check membandingkan password kiriman dengan hash; gagal login menghasilkan HTTP 401.
        if (! $user || ! Hash::check((string) $request->input('password'), $user->password)) {
            return response()->json(['detail' => 'Email atau password salah.'], 401);
        }

        // Membuat token Sanctum; nilai plainTextToken dikirim untuk dipakai sebagai Bearer token.
        $token = $user->createToken('app')->plainTextToken;

        return response()->json(['token' => $token, 'nama' => $user->name, 'foto' => $user->foto_url]);
    }

    // POST /api/logout
    public function logout(Request $request)
    {
        // Mencabut token yang dipakai pada permintaan ini sehingga tidak dapat digunakan lagi.
        $request->user()->currentAccessToken()->delete();

        return response()->json(['pesan' => 'Berhasil logout']);
    }

    // GET /api/profile
    public function profile(Request $request)
    {
        // Middleware Sanctum menyediakan pengguna yang terautentikasi dari token permintaan.
        $user = $request->user();

        // Mengirim hanya identitas yang diperlukan tanpa menyertakan password.
        return response()->json([
            'id' => $user->id,
            'email' => $user->email,
            'nama' => $user->name,
            'jurusan' => $user->jurusan,
            'foto' => $user->foto_url,
        ]);
    }
}
