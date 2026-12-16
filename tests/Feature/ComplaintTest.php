<?php

namespace Tests\Feature;

use App\Models\Complaint;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ComplaintTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_visitor_can_view_feedback_and_complaints_page(): void
    {
        $this->get('/kritik-saran')
            ->assertOk()
            ->assertInertia(fn ($page) => $page->component('public/kritik-saran'));
    }

    public function test_submission_requires_all_mandatory_fields(): void
    {
        $this->post('/kritik-saran', [
            'name' => '   ',
            'email' => '',
            'report_type' => 'Kritik & Saran',
            'department_category' => 'Layanan Akademik',
            'message' => '   ',
            'is_anonymous' => false,
        ])->assertSessionHasErrors(['name', 'email', 'message']);

        $this->assertSame(0, Complaint::count());
    }

    public function test_submission_rejects_invalid_email_or_phone_formats(): void
    {
        $invalidContacts = [
            'asal isi saja',
            '12345',
            'nama@domain',
            'nama..dua@uinbanten.ac.id',
            '081111111111',
            '0812abc45678',
        ];

        foreach ($invalidContacts as $contact) {
            $this->post('/kritik-saran', [
                'name' => 'Ahmad',
                'email' => $contact,
                'report_type' => 'Kritik & Saran',
                'department_category' => 'Layanan Akademik',
                'message' => 'Mohon periksa kualitas AC ruang kuliah.',
                'is_anonymous' => false,
            ])->assertSessionHasErrors('email');
        }

        $this->assertSame(0, Complaint::count());
    }

    public function test_visitor_can_submit_complaint_with_valid_email_or_phone_and_anonymously(): void
    {
        // Valid email
        $this->post('/kritik-saran', [
            'name' => 'Siti Nurhaliza',
            'email' => 'siti.nur@uinbanten.ac.id',
            'report_type' => 'Kritik & Saran',
            'department_category' => 'Sarana & Lab',
            'message' => 'AC di Lab Komputer lantai 2 perlu perawatan.',
            'is_anonymous' => false,
        ])->assertRedirect();

        $this->assertDatabaseHas('complaints', [
            'name' => 'Siti Nurhaliza',
            'email' => 'siti.nur@uinbanten.ac.id',
            'is_anonymous' => false,
            'status' => 'baru',
        ]);

        // Valid Indonesian phone/WhatsApp + anonymous mode
        $this->post('/kritik-saran', [
            'name' => '',
            'email' => '0812-3456-7890',
            'report_type' => 'WBS / Gratifikasi',
            'department_category' => 'Keuangan & UKT',
            'message' => 'Laporan anonim terkait dugaan pungutan di loket.',
            'is_anonymous' => true,
        ])->assertRedirect();

        $this->assertDatabaseHas('complaints', [
            'name' => null,
            'email' => '0812-3456-7890',
            'report_type' => 'WBS / Gratifikasi',
            'is_anonymous' => true,
            'status' => 'baru',
        ]);
    }

    public function test_only_authenticated_admin_can_update_complaint_status(): void
    {
        $complaint = Complaint::create([
            'name' => 'Pelapor',
            'email' => '+62 812 9876 5432',
            'report_type' => 'Pengaduan Layanan',
            'department_category' => 'Layanan Akademik',
            'message' => 'Proses surat keterangan aktif kuliah lambat.',
            'is_anonymous' => false,
            'status' => 'baru',
        ]);

        $this->put("/kritik-saran/{$complaint->id}", [
            'status' => 'selesai',
        ])->assertRedirect('/login');

        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->put("/kritik-saran/{$complaint->id}", [
                'status' => 'selesai',
                'admin_notes' => 'Sudah ditindaklanjuti Subbag Akademik.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('complaints', [
            'id' => $complaint->id,
            'status' => 'selesai',
            'admin_notes' => 'Sudah ditindaklanjuti Subbag Akademik.',
        ]);
    }
}
