<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Board;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MemberController extends Controller
{
    public function index(Board $board): JsonResponse
    {
        return response()->json($board->members);
    }

    public function store(Request $request, Board $board): JsonResponse
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'role'    => 'nullable|string|in:owner,member',
        ]);

        $board->members()->syncWithoutDetaching([
            $validated['user_id'] => ['role' => $validated['role'] ?? 'member']
        ]);

        return response()->json($board->members, 201);
    }

    public function destroy(Board $board, User $user): JsonResponse
    {
        $board->members()->detach($user->id);
        return response()->json(null, 204);
    }
}
