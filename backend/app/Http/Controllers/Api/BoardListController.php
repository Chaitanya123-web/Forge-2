<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Board;
use App\Models\BoardList;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BoardListController extends Controller
{
    public function index(Board $board): JsonResponse
    {
        $lists = $board->lists()->with(['cards.tags', 'cards.assignedUser'])->get();
        return response()->json($lists);
    }

    public function store(Request $request, Board $board): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $maxPosition = $board->lists()->max('position') ?? -1;
        $list = $board->lists()->create([
            'name'     => $validated['name'],
            'position' => $maxPosition + 1,
        ]);

        return response()->json($list, 201);
    }

    public function update(Request $request, BoardList $list): JsonResponse
    {
        $validated = $request->validate([
            'name'     => 'sometimes|required|string|max:255',
            'position' => 'sometimes|integer|min:0',
        ]);

        $list->update($validated);
        return response()->json($list);
    }

    public function destroy(BoardList $list): JsonResponse
    {
        $list->delete();
        return response()->json(null, 204);
    }

    /**
     * Reorder lists within a board.
     * Expects: { "order": [id, id, id, ...] }
     */
    public function reorder(Request $request, Board $board): JsonResponse
    {
        $request->validate(['order' => 'required|array']);

        foreach ($request->order as $position => $listId) {
            $board->lists()->where('id', $listId)->update(['position' => $position]);
        }

        return response()->json(['message' => 'Reordered']);
    }
}
