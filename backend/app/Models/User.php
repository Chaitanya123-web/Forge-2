<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class User extends Model
{
    use HasFactory;

    public $timestamps = true;

    protected $fillable = ['name', 'email', 'avatar'];

    public function boards(): BelongsToMany
    {
        return $this->belongsToMany(Board::class, 'board_members')
                    ->withPivot('role')
                    ->withTimestamps();
    }
}
