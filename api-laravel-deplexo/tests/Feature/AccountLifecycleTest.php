<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AccountLifecycleTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_validation_and_login(): void
    {
        $data = ['name' => 'Pengguna Baru', 'email' => 'baru@example.com', 'password' => 'password123', 'password_confirmation' => 'password123'];
        $this->postJson('/api/register', $data)->assertCreated()->assertJsonStructure(['token', 'nama', 'foto']);
        $this->postJson('/api/register', $data)->assertUnprocessable();
        $this->postJson('/api/login', $data)->assertOk();
        $user = User::where('email', $data['email'])->firstOrFail();
        $this->assertSame([], $user->profile_sections['identitas']);
        $data['email'] = 'lain@example.com';
        $data['password_confirmation'] = 'berbeda';
        $this->postJson('/api/register', $data)->assertUnprocessable();
    }

    public function test_photo_upload_replace_and_delete_are_persisted(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();
        $this->actingAs($user);
        $image = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=');
        $this->post('/api/profile/photo', ['foto' => UploadedFile::fake()->createWithContent('avatar.png', $image)], ['Accept' => 'application/json'])->assertOk()->assertJsonStructure(['foto']);
        $oldPath = $user->fresh()->foto;
        Storage::disk('public')->assertExists($oldPath);
        $this->post('/api/profile/photo', ['foto' => UploadedFile::fake()->createWithContent('baru.png', $image)], ['Accept' => 'application/json'])->assertOk();
        Storage::disk('public')->assertMissing($oldPath);
        $newPath = $user->fresh()->foto;
        $this->getJson('/api/profile')->assertJsonPath('foto', $user->fresh()->foto_url);
        $this->deleteJson('/api/profile/photo')->assertOk()->assertJsonPath('foto', null);
        Storage::disk('public')->assertMissing($newPath);
        $this->assertNull($user->fresh()->foto);
    }

    public function test_account_deletion_requires_password_and_only_deletes_owner(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['password' => 'password123', 'foto' => 'avatars/test.png']);
        $other = User::factory()->create();
        Storage::disk('public')->put('avatars/test.png', 'photo');
        $token = $user->createToken('app')->plainTextToken;
        $headers = ['Authorization' => 'Bearer '.$token];
        $this->deleteJson('/api/profile', ['password' => 'wrong'], $headers)->assertUnprocessable();
        $this->deleteJson('/api/profile', ['password' => 'password123'], $headers)->assertOk();
        $this->assertDatabaseMissing('users', ['id' => $user->id]);
        $this->assertDatabaseHas('users', ['id' => $other->id]);
        $this->assertDatabaseCount('personal_access_tokens', 0);
        Storage::disk('public')->assertMissing('avatars/test.png');
    }
}
