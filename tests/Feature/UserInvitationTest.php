<?php

namespace Tests\Feature;

use App\Enums\InventoryMode;
use App\Enums\MaterialUsageStatus;
use App\Mail\UserInvitationMail;
use App\Models\AuditLog;
use App\Models\Item;
use App\Models\ItemCategory;
use App\Models\ItemType;
use App\Models\Laboratory;
use App\Models\MaterialUsage;
use App\Models\Role;
use App\Models\Unit;
use App\Models\User;
use App\Models\UserInvitation;
use Database\Seeders\AuthorizationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class UserInvitationTest extends TestCase
{
    use RefreshDatabase;

    private Laboratory $laboratory;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->seed(AuthorizationSeeder::class);

        $this->laboratory = Laboratory::create([
            'code' => 'LAB01',
            'name' => 'Lab Utama',
            'is_active' => true,
        ]);

        $this->admin = User::factory()->create([
            'default_laboratory_id' => $this->laboratory->id,
        ]);
        $this->admin->roles()->attach(Role::where('name', 'super-admin')->firstOrFail());
        $this->admin->laboratories()->attach($this->laboratory);
    }

    public function test_admin_can_invite_staff_via_email(): void
    {
        Mail::fake();

        $response = $this->actingAs($this->admin)->post('/administration/users/invite', [
            'name' => 'Budi Santoso',
            'email' => 'budi@lab.id',
            'laboratory_ids' => [$this->laboratory->id],
            'default_laboratory_id' => $this->laboratory->id,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('user_invitations', [
            'email' => 'budi@lab.id',
            'name' => 'Budi Santoso',
            'role' => 'staff',
            'default_laboratory_id' => $this->laboratory->id,
            'accepted_at' => null,
        ]);

        $this->assertArrayNotHasKey('token_hash', AuditLog::latest('id')->firstOrFail()->new_values);

        Mail::assertSent(UserInvitationMail::class, function (UserInvitationMail $mail): bool {
            return $mail->hasTo('budi@lab.id')
                && $mail->invitation->name === 'Budi Santoso';
        });
    }

    public function test_invitation_tokens_are_hashed_at_rest(): void
    {
        $this->assertTrue(Schema::hasColumn('user_invitations', 'token_hash'));
        $this->assertFalse(Schema::hasColumn('user_invitations', 'token'));
    }

    public function test_user_invitation_mail_renders_properly(): void
    {
        $rawToken = 'ratna-token-789';
        $invitation = UserInvitation::create([
            'email' => 'ratna@lab.id',
            'name' => 'Ratna Sari',
            'role' => 'staff',
            'laboratory_ids' => [$this->laboratory->id],
            'default_laboratory_id' => $this->laboratory->id,
            'token_hash' => hash('sha256', $rawToken),
            'invited_by' => $this->admin->id,
            'expires_at' => now()->addDays(3),
        ]);

        $mail = new UserInvitationMail($invitation, $rawToken);
        $mail->assertHasSubject('Undangan Bergabung ke Sistem Operasional Lab - '.config('app.name'));
        $mail->assertSeeInHtml('Undangan Bergabung');
        $mail->assertSeeInHtml('Ratna Sari');
        $mail->assertSeeInHtml('ratna@lab.id');
        $mail->assertSeeInHtml('Aktivasi Akun & Buat Kata Sandi');
        $mail->assertSeeInHtml($rawToken);
    }

    public function test_invited_user_can_view_invitation_page_with_valid_token(): void
    {
        $rawToken = 'valid-test-token-12345';
        $invitation = UserInvitation::create([
            'email' => 'ani@lab.id',
            'name' => 'Ani Wijaya',
            'role' => 'staff',
            'laboratory_ids' => [$this->laboratory->id],
            'default_laboratory_id' => $this->laboratory->id,
            'token_hash' => hash('sha256', $rawToken),
            'invited_by' => $this->admin->id,
            'expires_at' => now()->addDays(3),
        ]);

        $response = $this->get("/invitations/{$rawToken}");
        $response->assertOk();
    }

    public function test_invited_user_cannot_view_expired_invitation(): void
    {
        $rawToken = 'expired-token-123';
        $invitation = UserInvitation::create([
            'email' => 'ani@lab.id',
            'name' => 'Ani Wijaya',
            'role' => 'staff',
            'laboratory_ids' => [$this->laboratory->id],
            'default_laboratory_id' => $this->laboratory->id,
            'token_hash' => hash('sha256', $rawToken),
            'invited_by' => $this->admin->id,
            'expires_at' => now()->subDay(),
        ]);

        $response = $this->get("/invitations/{$rawToken}");
        $response->assertRedirect('/login');
        $response->assertSessionHas('error');
    }

    public function test_invited_user_can_set_password_and_is_assigned_staff_role(): void
    {
        $rawToken = 'joko-token-456';
        $invitation = UserInvitation::create([
            'email' => 'joko@lab.id',
            'name' => 'Joko Susilo',
            'role' => 'staff',
            'laboratory_ids' => [$this->laboratory->id],
            'default_laboratory_id' => $this->laboratory->id,
            'token_hash' => hash('sha256', $rawToken),
            'invited_by' => $this->admin->id,
            'expires_at' => now()->addDays(3),
        ]);

        $response = $this->post("/invitations/{$rawToken}", [
            'password' => 'SecurePass123!',
            'password_confirmation' => 'SecurePass123!',
        ]);

        $response->assertRedirect('/dashboard');
        $this->assertAuthenticated();

        $user = User::where('email', 'joko@lab.id')->firstOrFail();
        $this->assertEquals('Joko Susilo', $user->name);
        $this->assertNotNull($user->email_verified_at);
        $this->assertTrue($user->hasRole('staff'));
        $this->assertTrue($user->laboratories->contains($this->laboratory));

        $invitation->refresh();
        $this->assertNotNull($invitation->accepted_at);
        $this->assertNull($invitation->token_hash);

        $this->post("/invitations/{$rawToken}", [
            'password' => 'AnotherSecurePass123!',
            'password_confirmation' => 'AnotherSecurePass123!',
        ])->assertRedirect('/login');
    }

    public function test_admin_can_resend_invitation(): void
    {
        Mail::fake();

        $oldToken = 'old-token';
        $invitation = UserInvitation::create([
            'email' => 'dewi@lab.id',
            'name' => 'Dewi Lestari',
            'role' => 'staff',
            'laboratory_ids' => [$this->laboratory->id],
            'token_hash' => hash('sha256', $oldToken),
            'invited_by' => $this->admin->id,
            'expires_at' => now()->subHour(),
        ]);

        $response = $this->actingAs($this->admin)->post("/administration/invitations/{$invitation->id}/resend");

        $response->assertRedirect();
        $invitation->refresh();
        $this->assertNotEquals(hash('sha256', $oldToken), $invitation->token_hash);
        $this->assertTrue($invitation->expires_at->isFuture());

        Mail::assertSent(UserInvitationMail::class, function (UserInvitationMail $mail): bool {
            return $mail->hasTo('dewi@lab.id');
        });
    }

    public function test_admin_can_cancel_invitation(): void
    {
        $rawToken = 'token-to-delete';
        $invitation = UserInvitation::create([
            'email' => 'batal@lab.id',
            'name' => 'User Batal',
            'role' => 'staff',
            'laboratory_ids' => [$this->laboratory->id],
            'token_hash' => hash('sha256', $rawToken),
            'invited_by' => $this->admin->id,
            'expires_at' => now()->addDays(1),
        ]);

        $response = $this->actingAs($this->admin)->delete("/administration/invitations/{$invitation->id}");

        $response->assertRedirect();
        $this->assertDatabaseMissing('user_invitations', ['id' => $invitation->id]);
    }

    public function test_can_delete_draft_material_usage_with_proper_permission(): void
    {
        $supervisor = User::factory()->create([
            'default_laboratory_id' => $this->laboratory->id,
        ]);
        $supervisor->roles()->attach(Role::where('name', 'supervisor')->firstOrFail());
        $supervisor->laboratories()->attach($this->laboratory);

        $type = ItemType::create(['name' => 'Reagen', 'is_active' => true]);
        $category = ItemCategory::create(['item_type_id' => $type->id, 'name' => 'Asam', 'is_active' => true]);
        $unit = Unit::create(['name' => 'Mililiter', 'symbol' => 'ml', 'is_active' => true]);
        $item = Item::create([
            'code' => 'HCL',
            'name' => 'HCl 1N',
            'item_type_id' => $type->id,
            'item_category_id' => $category->id,
            'default_unit_id' => $unit->id,
            'inventory_mode' => InventoryMode::Stock,
            'is_active' => true,
        ]);

        $usage = MaterialUsage::create([
            'laboratory_id' => $this->laboratory->id,
            'created_by' => $supervisor->id,
            'number' => 'USG-DRAFT-001',
            'usage_date' => now()->toDateString(),
            'status' => MaterialUsageStatus::Draft,
            'purpose' => 'Uji Coba Delete',
        ]);
        $usage->items()->create([
            'item_id' => $item->id,
            'unit_id' => $unit->id,
            'quantity' => 10,
        ]);

        $response = $this->actingAs($supervisor)->delete("/material-usages/{$usage->id}");

        $response->assertRedirect('/material-usages');
        $this->assertDatabaseMissing('material_usages', ['id' => $usage->id]);
        $this->assertDatabaseMissing('material_usage_items', ['material_usage_id' => $usage->id]);
    }
}
