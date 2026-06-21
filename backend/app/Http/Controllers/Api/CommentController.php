<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Card;
use App\Models\Comment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index(Card $card): JsonResponse
    {
        return response()->json($card->comments()->with('user')->get());
    }

    public function store(Request $request, Card $card): JsonResponse
    {
        $validated = $request->validate([
            'body'    => 'required|string',
            'user_id' => 'nullable|exists:users,id',
        ]);

        $comment = $card->comments()->create($validated);
        return response()->json($comment->load('user'), 201);
    }

    public function destroy(Comment $comment): JsonResponse
    {
        $comment->delete();
        return response()->json(null, 204);
    }
}
