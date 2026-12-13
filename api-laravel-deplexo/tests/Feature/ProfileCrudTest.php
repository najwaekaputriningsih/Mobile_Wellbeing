<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Database pengujian terpisah dan direset agar data pengguna asli tidak berubah.
class ProfileCrudTest extends TestCase
{
    use RefreshDatabase;

    // Contoh lengkap mencakup semua jenis bagian yang dapat dikelola dari halaman profil.
    private function sections(): array
    {
        return [
            'identitas' => [['label' => 'Nama Lengkap', 'value' => 'Najwa']],
            'kontak' => [['label' => 'Email', 'value' => 'najwa@example.com']],
            'pendidikan' => [['institusi' => 'Universitas', 'jurusan' => 'Informatika', 'tahun' => '2024 - sekarang']],
            'pengalaman' => [['posisi' => 'Magang', 'instansi' => 'Studio', 'periode' => '2026', 'deskripsi' => 'Membuat aplikasi']],
            'skills' => [['nama' => 'React', 'jenis' => 'Hard Skill']],
        ];
    }

    // Pastikan seluruh endpoint profil menolak permintaan tanpa token login.
    public function test_profile_endpoints_require_authentication(): void
    {
        $this->getJson('/api/profile-sections')->assertUnauthorized();
        $this->putJson('/api/profile-sections', ['sections' => $this->sections()])->assertUnauthorized();
        $this->getJson('/api/prestasi')->assertUnauthorized();
        $this->postJson('/api/prestasi', [])->assertUnauthorized();
        $this->putJson('/api/prestasi/1', [])->assertUnauthorized();
        $this->deleteJson('/api/prestasi/1')->assertUnauthorized();
    }

    // Penambahan, perubahan, dan penghapusan harus bertahan ketika profil dibaca ulang.
    public function test_all_profile_sections_can_be_created_edited_and_deleted(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $this->getJson('/api/profile-sections')->assertOk()->assertExactJson(['sections' => null]);
        $sections = $this->sections();
        $this->putJson('/api/profile-sections', compact('sections'))->assertOk()->assertExactJson(compact('sections'));
        $this->assertSame($sections, $user->fresh()->profile_sections);

        // Ubah satu nilai pada masing-masing bagian dan periksa hasil pembacaan ulang.
        foreach (['identitas' => 'value', 'kontak' => 'value', 'pendidikan' => 'institusi', 'pengalaman' => 'posisi', 'skills' => 'nama'] as $key => $field) {
            $sections[$key][0][$field] = 'Data diperbarui';
        }
        $this->putJson('/api/profile-sections', compact('sections'))->assertOk();
        $this->getJson('/api/profile-sections')->assertOk()->assertExactJson(compact('sections'));
        $sections = array_fill_keys(array_keys($sections), []);
        $this->putJson('/api/profile-sections', compact('sections'))->assertOk();
        $this->getJson('/api/profile-sections')->assertOk()->assertExactJson(compact('sections'));
    }

    // Input tidak lengkap dan jenis skill yang tidak dikenal harus ditolak server.
    public function test_invalid_profile_does_not_overwrite_saved_data(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $sections = $this->sections();
        $this->putJson('/api/profile-sections', compact('sections'))->assertOk();
        $sections['identitas'][0]['value'] = '   ';
        $sections['skills'][0]['jenis'] = 'Lainnya';
        $this->putJson('/api/profile-sections', compact('sections'))
            ->assertUnprocessable()->assertJsonValidationErrors(['sections.identitas.0.value', 'sections.skills.0.jenis']);
        $this->assertSame($this->sections(), $user->fresh()->profile_sections);
    }

    // Pengguna kedua tidak boleh mendapatkan atau mengubah profil dan prestasi pengguna pertama.
    public function test_profiles_and_achievements_are_isolated_between_users(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $this->actingAs($owner);
        $sections = $this->sections();
        $this->putJson('/api/profile-sections', compact('sections'))->assertOk();
        $achievement = ['nama' => 'Sertifikat React', 'penyelenggara' => 'Kampus', 'tahun' => '2026'];
        $id = $this->postJson('/api/prestasi', $achievement)->assertCreated()->json('id');

        $this->actingAs($other);
        $this->getJson('/api/profile-sections')->assertExactJson(['sections' => null]);
        $this->getJson('/api/prestasi')->assertExactJson([]);
        $this->putJson("/api/prestasi/$id", $achievement)->assertNotFound();
        $this->deleteJson("/api/prestasi/$id")->assertNotFound();
        $sections['identitas'][0]['value'] = 'Pengguna kedua';
        $this->putJson('/api/profile-sections', compact('sections'))->assertOk();
        $this->assertSame($this->sections(), $owner->fresh()->profile_sections);
    }

    // Alur CRUD prestasi lama tetap berjalan, termasuk validasi tahun empat digit.
    public function test_achievements_can_be_created_edited_and_deleted(): void
    {
        $this->actingAs(User::factory()->create());
        $data = ['nama' => 'Juara', 'penyelenggara' => 'Kampus', 'tahun' => '2026'];
        $id = $this->postJson('/api/prestasi', $data)->assertCreated()->json('id');
        $data['nama'] = 'Sertifikat';
        $this->putJson("/api/prestasi/$id", $data)->assertOk()->assertJsonPath('nama', 'Sertifikat');
        $this->getJson('/api/prestasi')->assertJsonCount(1)->assertJsonPath('0.nama', 'Sertifikat');
        $data['tahun'] = 'abc';
        $this->putJson("/api/prestasi/$id", $data)->assertUnprocessable();
        $this->deleteJson("/api/prestasi/$id")->assertOk();
        $this->getJson('/api/prestasi')->assertExactJson([]);
    }
}
