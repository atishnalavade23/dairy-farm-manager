<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dung_records', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->decimal('quantity_kg', 8, 2); // dung collected in kg
            $table->enum('usage', ['sold', 'biogas', 'manure', 'stored'])->default('stored');
            $table->decimal('revenue', 10, 2)->default(0.00); // money earned if sold
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dung_records');
    }
};
