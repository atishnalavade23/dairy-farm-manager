<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('food_logs', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->string('food_type'); // e.g. Dry Fodder, Green Grass, Concentrate Mix, Silage
            $table->decimal('quantity_kg', 8, 2); // amount fed in kg
            $table->decimal('cost', 10, 2)->default(0.00); // cost associated if purchased specifically
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('food_logs');
    }
};
