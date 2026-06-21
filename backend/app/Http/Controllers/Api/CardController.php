<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BoardList;
use App\Models\Card;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CardController extends Controller
{
    public function index(BoardList $list): JsonResponse
    {
        $cards = $list->cards()->with(['tags', 'assignedUser', 'comments.user'])->get();
        return response()->json($cards);
    }

    public function store(Request $request, BoardList $list): JsonResponse
    {
        $validated = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
            'due_date'    => 'nullable|date',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $maxPosition = $list->cards()->max('position') ?? -1;
        $card = $list->cards()->create([
            ...$validated,
            'position' => $maxPosition + 1,
        ]);

        return response()->json($card->load(['tags', 'assignedUser']), 201);
    }

    public function show(Card $card): JsonResponse
    {
        return response()->json($card->load(['tags', 'assignedUser', 'comments.user', 'list.board']));
    }

    public function update(Request $request, Card $card): JsonResponse
    {
        $validated = $request->validate([
            'title'       => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'due_date'    => 'nullable|date',
            'assigned_to' => 'nullable|exists:users,id',
        ]);

        $card->update($validated);
        return response()->json($card->fresh(['tags', 'assignedUser']));
    }

    public function destroy(Card $card): JsonResponse
    {
        $card->delete();
        return response()->json(null, 204);
    }

    /**
     * Move a card to a different list and/or position.
     * Body: { "list_id": 3, "position": 1 }
     */
    public function move(Request $request, Card $card): JsonResponse
    {
        $request->validate([
            'list_id'  => 'required|exists:lists,id',
            'position' => 'required|integer|min:0',
        ]);

        $newListId  = $request->list_id;
        $newPos     = $request->position;
        $oldListId  = $card->list_id;
        $oldPos     = $card->position;

        // Remove from old position
        if ($oldListId == $newListId) {
            // Reorder within same list
            Card::where('list_id', $oldListId)
                ->where('id', '!=', $card->id)
                ->where('position', '>=', min($oldPos, $newPos))
                ->where('position', '<=', max($oldPos, $newPos))
                ->each(function ($c) use ($oldPos, $newPos) {
                    $c->increment('position', $newPos < $oldPos ? 1 : -1);
                });
        } else {
            // Moving to a different list — close the gap in old list
            Card::where('list_id', $oldListId)
                ->where('position', '>', $oldPos)
                ->decrement('position');

            // Open a slot in new list
            Card::where('list_id', $newListId)
                ->where('position', '>=', $newPos)
                ->increment('position');
        }

        $card->update(['list_id' => $newListId, 'position' => $newPos]);

        return response()->json($card->fresh(['tags', 'assignedUser']));
    }

    public function attachTag(Card $card, int $tagId): JsonResponse
    {
        $card->tags()->syncWithoutDetaching([$tagId]);
        return response()->json($card->load('tags'));
    }

    public function detachTag(Card $card, int $tagId): JsonResponse
    {
        $card->tags()->detach($tagId);
        return response()->json($card->load('tags'));
    }
}
