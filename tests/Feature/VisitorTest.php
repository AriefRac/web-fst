<?php

use App\Models\ActiveVisitor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('visitor heartbeat records active visitor and prunes expired sessions', function () {
    ActiveVisitor::query()->insert([
        'visitor_key' => 'expired-visitor',
        'last_seen_at' => now()->subMinutes(5),
    ]);

    $response = $this->postJson('/api/visitors/heartbeat');

    $response->assertOk()
        ->assertJson([
            'online' => 1,
        ]);

    expect(ActiveVisitor::query()->where('visitor_key', 'expired-visitor')->exists())->toBeFalse();
});

test('visitor online endpoint returns current active count without counting the poller', function () {
    ActiveVisitor::query()->insert([
        [
            'visitor_key' => 'active-1',
            'last_seen_at' => now(),
        ],
        [
            'visitor_key' => 'active-2',
            'last_seen_at' => now()->subSeconds(30),
        ],
        [
            'visitor_key' => 'stale-1',
            'last_seen_at' => now()->subMinutes(3),
        ],
    ]);

    $response = $this->getJson('/api/visitors/online');

    $response->assertOk()
        ->assertJson([
            'online' => 2,
        ]);
});

