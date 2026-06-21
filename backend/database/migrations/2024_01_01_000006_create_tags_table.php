<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('tags', function (Blueprint $table) {
            $table->id();
            $table->foreignId('board_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('color')->default('#6366f1'); // hex color
            $table->timestamps();
        });

        Schema::create('card_tags', function (Blueprint $table) {
            $table->foreignId('card_id')->constrained()->onDelete('cascade');
            $table->foreignId('tag_id')->constrained()->onDelete('cascade');
            $table->primary(['card_id', 'tag_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('card_tags');
        Schema::dropIfExists('tags');
    }
};
