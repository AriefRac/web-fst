<?php

namespace Tests\Feature;

use App\Models\AcademicCalendar;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AcademicCalendarTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_visitor_can_view_default_academic_calendar(): void
    {
        $this->get('/kalender')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('public/kalender')
                ->where(
                    'calendar.gdriveUrl',
                    'https://drive.google.com/file/d/1AD9T6rFLkq2XgqSAqdVn0vCC9z5EmYW_/view',
                ));
    }

    public function test_guest_cannot_update_or_delete_academic_calendar(): void
    {
        $this->put('/kalender', [
            'title' => 'Kalender Baru',
            'gdrive_url' => 'https://drive.google.com/file/d/abc123456789/view',
        ])->assertRedirect('/login');

        $this->delete('/kalender')->assertRedirect('/login');
    }

    public function test_authenticated_admin_can_upsert_and_delete_single_academic_calendar(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->put('/kalender', [
                'title' => 'Kalender Akademik 2027',
                'description' => 'Edisi terbaru kalender akademik.',
                'gdrive_url' => 'https://drive.google.com/file/d/NewCalId12345/view',
            ])
            ->assertRedirect();

        $this->assertSame(1, AcademicCalendar::count());
        $this->assertDatabaseHas('academic_calendars', [
            'title' => 'Kalender Akademik 2027',
            'gdrive_url' => 'https://drive.google.com/file/d/NewCalId12345/view',
        ]);

        $this->actingAs($admin)
            ->delete('/kalender')
            ->assertRedirect();

        $this->assertSame(0, AcademicCalendar::count());
    }
}
