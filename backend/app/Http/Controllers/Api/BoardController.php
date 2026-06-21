<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Board;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BoardController extends Controller
{
    public function index(): JsonResponse
    {
        $boards = Board::withCount('members')->get();
        return response()->json($boards);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'             => 'required|string|max:255',
            'description'      => 'nullable|string',
            'background_color' => 'nullable|string|max:20',
        ]);

        $board = Board::create($validated);
        return response()->json($board, 201);
    }

    public function show(Board $board): JsonResponse
    {
        $board->load([
            'lists.cards.tags',
            'lists.cards.assignedUser',
            'lists.cards.comments.user',
            'members',
            'tags',
        ]);
        return response()->json($board);
    }

    public function update(Request $request, Board $board): JsonResponse
    {
        $validated = $request->validate([
            'name'             => 'sometimes|required|string|max:255',
            'description'      => 'nullable|string',
            'background_color' => 'nullable|string|max:20',
        ]);

        $board->update($validated);
        return response()->json($board);
    }

    public function destroy(Board $board): JsonResponse
    {
        $board->delete();
        return response()->json(null, 204);
    }
}
