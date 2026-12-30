<?php

namespace Tests\Feature\Auth;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Fortify\Features;
use Tests\TestCase;

class RegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_screen_respects_feature_configuration(): void
    {
        if (! Features::enabled(Features::registration())) {
            $this->get('/register')->assertNotFound();

            return;
        }
        $response = $this->get(route('register'));

        $response->assertOk();
    }

    public function test_registration_respects_feature_configuration(): void
    {
        $payload = [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ];
        if (! Features::enabled(Features::registration())) {
            $this->post('/register', $payload)->assertNotFound();
            $this->assertGuest();
            $this->assertDatabaseMissing('users', ['email' => $payload['email']]);

            return;
        }
        $response = $this->post(route('register.store'), $payload);
        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));
    }
}
