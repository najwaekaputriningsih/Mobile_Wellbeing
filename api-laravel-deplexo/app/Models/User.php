<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

// Daftar atribut yang boleh diisi massal melalui Eloquent.
#[Fillable(['name', 'email', 'password', 'foto'])]
// Sembunyikan password dan remember_token ketika model diubah menjadi JSON/array.
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    // Trait menyediakan token Sanctum, factory data uji, dan fasilitas notifikasi.
    use HasApiTokens, HasFactory, Notifiable;

    // Atribut turunan: alamat lengkap foto profil agar aplikasi mobile bisa langsung menampilkannya.
    protected $appends = ['foto_url'];

    public function getFotoUrlAttribute(): ?string
    {
        return $this->foto ? asset('storage/'.$this->foto) : null;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            // Konversi waktu verifikasi menjadi objek tanggal dan hash password saat diisi.
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            // Eloquent mengubah JSON profil menjadi array PHP dan sebaliknya saat disimpan.
            'profile_sections' => 'array',
        ];
    }
}
