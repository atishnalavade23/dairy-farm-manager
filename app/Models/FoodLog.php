<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FoodLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'date',
        'food_type',
        'quantity_kg',
        'cost',
        'notes',
    ];

    protected $casts = [
        'date' => 'date',
        'quantity_kg' => 'decimal:2',
        'cost' => 'decimal:2',
    ];
}
