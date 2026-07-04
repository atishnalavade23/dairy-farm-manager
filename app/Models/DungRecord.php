<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DungRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'date',
        'quantity_kg',
        'usage',
        'revenue',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'quantity_kg' => 'decimal:2',
        'revenue' => 'decimal:2',
    ];
}
