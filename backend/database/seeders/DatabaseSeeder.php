<?php

namespace Database\Seeders;

use App\Models\Board;
use App\Models\BoardList;
use App\Models\Card;
use App\Models\Comment;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create users
        $alice = User::create(['name' => 'Alice Chen', 'email' => 'alice@forge2.dev']);
        $bob   = User::create(['name' => 'Bob Kumar', 'email' => 'bob@forge2.dev']);
        $priya = User::create(['name' => 'Priya Sharma', 'email' => 'priya@forge2.dev']);

        // Create a demo board
        $board = Board::create([
            'name' => 'Forge2 Kanban',
            'description' => 'The qualifier build board',
            'background_color' => '#0f172a',
        ]);

        // Add members
        $board->members()->attach([$alice->id, $bob->id, $priya->id], ['role' => 'member']);

        // Create tags
        $tagBug     = Tag::create(['board_id' => $board->id, 'name' => 'bug',     'color' => '#ef4444']);
        $tagDesign  = Tag::create(['board_id' => $board->id, 'name' => 'design',  'color' => '#a855f7']);
        $tagFeature = Tag::create(['board_id' => $board->id, 'name' => 'feature', 'color' => '#22c55e']);
        $tagAPI     = Tag::create(['board_id' => $board->id, 'name' => 'api',     'color' => '#3b82f6']);

        // Create lists
        $todo  = BoardList::create(['board_id' => $board->id, 'name' => 'To Do',  'position' => 0]);
        $doing = BoardList::create(['board_id' => $board->id, 'name' => 'Doing',  'position' => 1]);
        $done  = BoardList::create(['board_id' => $board->id, 'name' => 'Done',   'position' => 2]);

        // Cards in To Do
        $card1 = Card::create([
            'list_id'     => $todo->id,
            'title'       => 'Scaffold Laravel API',
            'description' => 'Set up Laravel with SQLite, create migrations and models',
            'due_date'    => now()->addDay()->toDateString(),
            'assigned_to' => $alice->id,
            'position'    => 0,
        ]);
        $card1->tags()->attach([$tagAPI->id, $tagFeature->id]);

        $card2 = Card::create([
            'list_id'     => $todo->id,
            'title'       => 'Fix CORS headers',
            'description' => 'Frontend cannot reach the API — CORS missing',
            'due_date'    => now()->subDay()->toDateString(), // overdue
            'assigned_to' => $bob->id,
            'position'    => 1,
        ]);
        $card2->tags()->attach([$tagBug->id]);

        // Cards in Doing
        $card3 = Card::create([
            'list_id'     => $doing->id,
            'title'       => 'Build Kanban board UI',
            'description' => 'React + Vite with drag-and-drop between columns',
            'due_date'    => now()->toDateString(),
            'assigned_to' => $priya->id,
            'position'    => 0,
        ]);
        $card3->tags()->attach([$tagDesign->id, $tagFeature->id]);

        Comment::create([
            'card_id' => $card3->id,
            'user_id' => $alice->id,
            'body'    => 'Using @hello-pangea/dnd for drag-and-drop — approved.',
        ]);

        // Cards in Done
        $card4 = Card::create([
            'list_id'  => $done->id,
            'title'    => 'Set up repo structure',
            'description' => 'README, ARCHITECTURE, agent-log, .gitignore all done',
            'position' => 0,
        ]);
        $card4->tags()->attach([$tagFeature->id]);
    }
}
