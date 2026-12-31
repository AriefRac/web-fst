<?php

namespace App\Http\Controllers;

use App\Models\ActiveVisitor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VisitorController extends Controller
{
    public function heartbeat(Request $request): JsonResponse
    {
        $fetchSite = strtolower((string) $request->header('Sec-Fetch-Site', ''));
        if ($fetchSite === 'cross-site') {
            abort(403, 'Permintaan lintas situs tidak diizinkan.');
        }

        $sessionCookieName = (string) config('session.cookie', 'laravel_session');
        $hasClientSessionCookie = $request->cookies->has($sessionCookieName);

        $rawKey = ($hasClientSessionCookie && $request->hasSession())
            ? 'sid|'.$request->session()->getId()
            : 'ip|'.($request->ip() ?? '0.0.0.0').'|'.($request->userAgent() ?? '');

        $visitorKey = hash('sha256', $rawKey);
        $online = ActiveVisitor::touchVisitor($visitorKey);

        return response()->json([
            'online' => $online,
        ]);
    }

    public function online(): JsonResponse
    {
        return response()->json([
            'online' => ActiveVisitor::countOnline(),
        ]);
    }
}

