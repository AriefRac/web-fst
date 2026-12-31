<?php

namespace App\Http\Controllers\Cms;

use App\Enums\NewsStatus;
use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\Event;
use App\Models\Journal;
use App\Models\Post;
use App\Models\Publication;
use App\Models\Scholarship;
use App\Models\StudyProgram;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user !== null && $user->isSuperAdmin();

        $stats = [
            'newsPublished' => 0,
            'newsPendingReview' => 0,
            'eventsUpcoming' => 0,
            'scholarshipsTotal' => 0,
            'studyPrograms' => 0,
            'journals' => 0,
            'publications' => 0,
            'complaintsOpen' => 0,
            'usersActive' => 0,
        ];

        $recentPosts = [];
        $upcomingEvents = [];
        $recentComplaints = [];

        if (Schema::hasTable('berita')) {
            Post::autoPublishStaleSubmissionsIfDue();

            $stats['newsPublished'] = Post::query()
                ->where('status', NewsStatus::Terbit)
                ->count();
            $stats['newsPendingReview'] = Post::query()
                ->where('status', NewsStatus::MenungguTinjauan)
                ->count();

            $recentPosts = Post::query()
                ->latest('updated_at')
                ->latest('id')
                ->limit(5)
                ->get(['id', 'title', 'category', 'status', 'updated_at', 'published_at'])
                ->map(fn (Post $post): array => [
                    'id' => $post->id,
                    'title' => $post->title,
                    'category' => $post->category,
                    'status' => $post->status->value,
                    'statusLabel' => $post->status->label(),
                    'date' => ($post->published_at ?? $post->updated_at)?->timezone('Asia/Jakarta')->toIso8601String(),
                ])
                ->all();
        }

        if (Schema::hasTable('agenda')) {
            $stats['eventsUpcoming'] = Event::query()->upcoming()->count();

            $upcomingEvents = Event::query()
                ->upcoming()
                ->limit(5)
                ->get(['id', 'title', 'starts_at', 'venue', 'location_type'])
                ->map(fn (Event $event): array => [
                    'id' => $event->id,
                    'title' => $event->title,
                    'startsAt' => $event->starts_at->copy()->timezone('Asia/Jakarta')->toIso8601String(),
                    'venue' => $event->venue ?? '',
                    'locationType' => $event->location_type,
                ])
                ->all();
        }

        if (Schema::hasTable('beasiswa')) {
            $stats['scholarshipsTotal'] = Scholarship::query()->count();
        }

        if (Schema::hasTable('program_studi')) {
            $stats['studyPrograms'] = StudyProgram::query()->count();
        }

        if (Schema::hasTable('jurnal')) {
            $stats['journals'] = Journal::query()->count();
        }

        if (Schema::hasTable('publikasi')) {
            $stats['publications'] = Publication::query()->count();
        }

        if ($isSuperAdmin) {
            $stats['usersActive'] = User::query()
                ->where('is_active', true)
                ->count();

            if (Schema::hasTable('pengaduan')) {
                $stats['complaintsOpen'] = Complaint::query()
                    ->whereNotIn('status', ['selesai', 'ditolak', 'closed', 'resolved'])
                    ->count();

                $recentComplaints = Complaint::query()
                    ->latest('created_at')
                    ->latest('id')
                    ->limit(5)
                    ->get(['id', 'name', 'report_type', 'department_category', 'is_anonymous', 'status', 'created_at'])
                    ->map(fn (Complaint $complaint): array => [
                        'id' => $complaint->id,
                        'name' => $complaint->is_anonymous ? 'Anonim' : $complaint->name,
                        'reportType' => $complaint->report_type,
                        'department' => $complaint->department_category,
                        'status' => $complaint->status,
                        'createdAt' => $complaint->created_at?->timezone('Asia/Jakarta')->toIso8601String(),
                    ])
                    ->all();
            }
        }

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentPosts' => $recentPosts,
            'upcomingEvents' => $upcomingEvents,
            'recentComplaints' => $recentComplaints,
        ]);
    }
}
