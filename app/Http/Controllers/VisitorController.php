<?php

namespace App\Http\Controllers;

use App\Models\ActiveVisitor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VisitorController extends Controller
{
    public function heartbeat(Request $request): JsonResponse
    {
        $rawKey = $request->hasSession()
            ? $request->session()->getId()
            : ($request->ip() ?? '0.0.0.0').'|'.($request->userAgent() ?? '');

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

