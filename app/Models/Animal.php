<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Animal extends Model
{
    use HasFactory;

    protected $fillable = [
        'tag_number',
        'name',
        'type',
        'breed',
        'gender',
        'status',
        'date_of_birth',
        'mother_id',
        'notes',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
    ];

    public function mother(): BelongsTo
    {
        return $this->belongsTo(Animal::class, 'mother_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Animal::class, 'mother_id');
    }

    public function milkRecords(): HasMany
    {
        return $this->hasMany(MilkRecord::class);
    }
}
