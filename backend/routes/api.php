<?php

use App\Http\Controllers\Api\BoardController;
use App\Http\Controllers\Api\BoardListController;
use App\Http\Controllers\Api\CardController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\MemberController;
use App\Http\Controllers\Api\TagController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Users
Route::get('/users',  [UserController::class, 'index']);
Route::post('/users', [UserController::class, 'store']);

// Boards
Route::get('/boards',        [BoardController::class, 'index']);
Route::post('/boards',       [BoardController::class, 'store']);
Route::get('/boards/{board}',    [BoardController::class, 'show']);
Route::put('/boards/{board}',    [BoardController::class, 'update']);
Route::delete('/boards/{board}', [BoardController::class, 'destroy']);

// Board members
Route::get('/boards/{board}/members',         [MemberController::class, 'index']);
Route::post('/boards/{board}/members',        [MemberController::class, 'store']);
Route::delete('/boards/{board}/members/{user}', [MemberController::class, 'destroy']);

// Board tags
Route::get('/boards/{board}/tags',        [TagController::class, 'index']);
Route::post('/boards/{board}/tags',       [TagController::class, 'store']);
Route::delete('/tags/{tag}',              [TagController::class, 'destroy']);

// Lists
Route::get('/boards/{board}/lists',          [BoardListController::class, 'index']);
Route::post('/boards/{board}/lists',         [BoardListController::class, 'store']);
Route::post('/boards/{board}/lists/reorder', [BoardListController::class, 'reorder']);
Route::put('/lists/{list}',                  [BoardListController::class, 'update']);
Route::delete('/lists/{list}',               [BoardListController::class, 'destroy']);

// Cards
Route::get('/lists/{list}/cards',  [CardController::class, 'index']);
Route::post('/lists/{list}/cards', [CardController::class, 'store']);
Route::get('/cards/{card}',        [CardController::class, 'show']);
Route::put('/cards/{card}',        [CardController::class, 'update']);
Route::delete('/cards/{card}',     [CardController::class, 'destroy']);
Route::post('/cards/{card}/move',  [CardController::class, 'move']);

// Card tags
Route::post('/cards/{card}/tags/{tagId}',   [CardController::class, 'attachTag']);
Route::delete('/cards/{card}/tags/{tagId}', [CardController::class, 'detachTag']);

// Comments
Route::get('/cards/{card}/comments',    [CommentController::class, 'index']);
Route::post('/cards/{card}/comments',   [CommentController::class, 'store']);
Route::delete('/comments/{comment}',    [CommentController::class, 'destroy']);
