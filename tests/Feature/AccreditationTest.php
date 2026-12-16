<?php

namespace Tests\Feature;

use App\Models\ProgramAccreditation;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AccreditationTest extends TestCase
{
    use RefreshDatabase;

    public function test_akreditasi_page_loads_items_from_database(): void
    {
        $this->get('/akreditasi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/akreditasi')
                ->has('accreditations', 5)
                ->where('accreditations.0.studyProgram', 'Matematika')
                ->where('accreditations.2.accreditation', 'Baik Sekali'));
    }

    public function test_admin_can_update_certificate_url_in_database(): void
    {
        $admin = User::factory()->create();
        $kimia = ProgramAccreditation::query()->where('study_program', 'Kimia')->firstOrFail();

        $this->actingAs($admin)
            ->put("/akreditasi/{$kimia->id}", [
                'certificate_url' => 'https://drive.google.com/file/d/KimiaCert123/view',
            ])
            ->assertRedirect();

        $this->get('/akreditasi')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('accreditations.1.certificateUrl', 'https://drive.google.com/file/d/KimiaCert123/view'));
    }
}
