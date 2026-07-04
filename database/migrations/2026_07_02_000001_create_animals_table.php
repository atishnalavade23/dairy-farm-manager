<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animals', function (Blueprint $table) {
            $table->id();
            $table->string('tag_number')->unique(); // e.g. COW-001, BUF-001
            $table->string('name')->nullable();
            $table->enum('type', ['cow', 'buffalo', 'calf']);
            $table->string('breed')->nullable(); // e.g. Holstein Friesian, Gir, Murrah
            $table->enum('gender', ['male', 'female']);
            $table->enum('status', ['active', 'sold', 'deceased'])->default('active');
            $table->date('date_of_birth')->nullable();
            $table->foreignId('mother_id')->nullable()->constrained('animals')->nullOnDelete(); // for calves
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('animals');
    }
};
